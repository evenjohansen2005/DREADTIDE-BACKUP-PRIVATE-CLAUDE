PAGES["crew"] = {"head": "\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Luckiest+Guy&amp;family=Michroma&amp;family=Roboto+Mono:wght@500;700&amp;family=Figtree:wght@600;700;800;900&amp;display=swap\" rel=\"stylesheet\">\n<style>\nbody{margin:0;background:#000}\nbutton{font-family:inherit;cursor:pointer}\n.buy{transition:transform .14s cubic-bezier(.2,1.6,.4,1),filter .14s}.buy:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.12)}.buy:active{transform:translateY(3px) scale(.95)}\n.soft{transition:filter .14s,transform .14s}.soft:hover{filter:brightness(1.3)}.soft:active{transform:scale(.94)}\n.nv{transition:transform .22s cubic-bezier(.2,1.7,.4,1)}.nv:hover{transform:translateY(-8px) scale(1.12)}\n@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}\n</style>\n", "tpl": "\n\n<div style=\"width: 1280px; height: 720px; position: relative; overflow: hidden; background: #05070F; color: #EEF2F8; font-family: Figtree, system-ui, sans-serif; user-select: none\">\n\n  <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; background-size: 100% 100%; {{bgStyle}}\"></div>      <!-- the painting as a plain picture: seen until the live stage has started, and if it cannot start -->\n  <!-- the crew quarters, with your crew standing in them. Tap a crew member -->\n  <canvas id=\"gx\" width=\"1280\" height=\"720\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; cursor: pointer\"></canvas>\n\n  <!-- the four places at the front: whoever stands here is in your crew -->\n  <sc-for list=\"{{rings}}\" as=\"r\" hint-placeholder-count=\"4\">\n    <div style=\"position: absolute; width: 150px; height: 34px; margin: -17px 0 0 -75px; border-radius: 50%; box-sizing: border-box; pointer-events: none; {{r.style}}\"></div>\n    <div style=\"position: absolute; width: 150px; margin-left: -75px; text-align: center; white-space: pre; line-height: 1.6; font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 1.2px; font-weight: 700; pointer-events: none; {{r.labelStyle}}\">{{r.label}}</div>\n  </sc-for>\n  <sc-if value=\"{{showPass}}\" hint-placeholder-val=\"{{ true }}\">\n    <button class=\"buy\" aria-label=\"Open the fourth crew slot\" onClick=\"{{passTap}}\" style=\"position: absolute; left: 595px; top: 512px; width: 130px; height: 44px; border-radius: 12px; border: 2.5px solid #0B2A10; background: linear-gradient(180deg, #B8FF8A, #4FD060); color: #0B2A10; font-family: 'Luckiest Guy', cursive; font-size: 15px; line-height: 1; letter-spacing: .5px; box-shadow: 0 5px 0 #1E6A2A\">+1 CREW SLOT<div style=\"font-family: 'Roboto Mono', monospace; font-size: 9.5px; font-weight: 700; margin-top: 2px\">GAME PASS</div></button>\n  </sc-if>\n\n  <!-- what each one in your crew does, or how long until they are back -->\n  <sc-for list=\"{{tags}}\" as=\"t\" hint-placeholder-count=\"4\"><div style=\"position: absolute; height: 22px; padding: 0 10px; border-radius: 11px; display: flex; align-items: center; font-family: 'Luckiest Guy', cursive; font-size: 12.5px; letter-spacing: .6px; white-space: nowrap; transform: translateX(-50%); pointer-events: none; {{t.style}}\">{{t.text}}</div></sc-for>\n  <sc-for list=\"{{nums}}\" as=\"n\" hint-placeholder-count=\"3\"><div style=\"position: absolute; font-family: 'Luckiest Guy', cursive; line-height: 1; letter-spacing: 1px; white-space: nowrap; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; pointer-events: none; {{n.style}}\">{{n.text}}</div></sc-for>\n\n  <!-- your Beli, and how much of the crew you have found -->\n  <div style=\"position: absolute; left: 22px; top: 12px; display: flex; align-items: center; gap: 10px; pointer-events: none\">\n    <div style=\"display: none; width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFF1B0, #FFC440 45%, #B8780E); border: 2.5px solid #5A3606; box-shadow: 0 0 16px rgba(255,196,64,.6)\"></div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 34px; line-height: 1; letter-spacing: 1px; color: #FFE7A0; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; display: none; transform-origin: 0 50%; {{walStyle}}\">{{walText}}</div>\n  </div>\n  <div style=\"position: absolute; left: 22px; top: 18px; width: 600px; white-space: nowrap; pointer-events: none\">\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 22px; letter-spacing: 1px; color: #fff; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill\">{{crewCount}}</div>\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2px; font-weight: 700; color: #FFE7A0; margin-top: 4px; text-shadow: 0 1px 6px #05060E, 0 0 3px #05060E\">{{nextText}}</div>\n  </div>\n\n  <!-- the one you picked: what they do for you, and where you can send them -->\n  <div style=\"position: absolute; left: 872px; top: 66px; width: 390px; height: 574px; border-radius: 18px; box-sizing: border-box; background: rgba(6,10,24,.80); border: 1.5px solid; box-shadow: 0 14px 40px rgba(0,0,0,.5); backdrop-filter: blur(6px); {{panel}}\">\n    <div style=\"position: absolute; left: 20px; top: 14px; font-family: 'Luckiest Guy', cursive; font-size: 30px; line-height: 1; letter-spacing: 1px; color: #fff; white-space: nowrap\">{{selName}}</div>\n    <div style=\"position: absolute; left: 20px; top: 50px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2px; font-weight: 700; {{selLineStyle}}\">{{selLine}}</div>\n    <div style=\"position: absolute; left: 20px; top: 72px; width: 350px; height: 62px; border-radius: 12px; box-sizing: border-box; padding: 9px 14px; {{pasBox}}\">\n      <div style=\"font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; color: #A9BBDB\">{{pasTitle}}</div>\n      <div style=\"font-size: 16px; font-weight: 900; line-height: 1.2; margin-top: 5px; color: #fff\">{{pasText}}</div>\n    </div>\n    <button class=\"buy\" aria-label=\"Put in the crew, or take out\" onClick=\"{{mainTap}}\" style=\"position: absolute; left: 20px; top: 146px; width: 350px; height: 46px; border-radius: 14px; font-family: 'Luckiest Guy', cursive; font-size: 19px; line-height: 1; letter-spacing: 1px; box-shadow: 0 5px 0 rgba(0,0,0,.45); {{mainStyle}}\">{{mainText}}<div style=\"font-family: Michroma, sans-serif; font-size: 7px; letter-spacing: 1.5px; font-weight: 700; margin-top: 4px\">{{mainSub}}</div></button>\n\n    <div style=\"position: absolute; left: 20px; top: 210px; font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 3px; font-weight: 700; color: #A9BBDB\">{{misTitle}}</div>\n    <sc-for list=\"{{mis}}\" as=\"m\" hint-placeholder-count=\"3\">\n      <div style=\"position: absolute; left: 20px; width: 350px; height: 70px; border-radius: 12px; box-sizing: border-box; background: rgba(255,255,255,.045); border: 1.5px solid rgba(160,185,230,.25); {{m.box}}\">\n        <div style=\"position: absolute; left: 12px; top: 9px; font-family: 'Luckiest Guy', cursive; font-size: 17px; line-height: 1; color: #fff\">{{m.name}}</div>\n        <div style=\"position: absolute; left: 12px; top: 30px; font-family: 'Roboto Mono', monospace; font-size: 12px; font-weight: 700; color: #FFE7A0; white-space: nowrap\">{{m.pay}}</div>\n        <div style=\"position: absolute; left: 12px; top: 48px; font-size: 11px; font-weight: 800; color: #7BF0A4; white-space: nowrap\">{{m.extra}}</div>\n        <button class=\"buy\" aria-label=\"Send on this mission\" onClick=\"{{m.tap}}\" style=\"position: absolute; right: 9px; top: 12px; width: 108px; height: 46px; border-radius: 12px; font-family: 'Luckiest Guy', cursive; font-size: 16px; line-height: 1; letter-spacing: 1px; box-shadow: 0 4px 0 rgba(0,0,0,.45); {{m.btn}}\">{{m.btnText}}<div style=\"font-family: 'Roboto Mono', monospace; font-size: 9.5px; font-weight: 700; margin-top: 3px\">{{m.cost}}</div></button>\n      </div>\n    </sc-for>\n\n    <div style=\"position: absolute; left: 20px; top: 474px; width: 350px; height: 84px; border-radius: 12px; box-sizing: border-box; padding: 10px 14px; {{stBox}}\">\n      <div style=\"font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; {{stTitleStyle}}\">{{stTitle}}</div>\n      <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 24px; line-height: 1; letter-spacing: 1px; margin-top: 6px; white-space: nowrap; {{stBigStyle}}\">{{stBig}}</div>\n      <div style=\"font-size: 11.5px; font-weight: 800; margin-top: 6px; color: #C9D6EC; white-space: nowrap\">{{stSmall}}</div>\n    </div>\n    <sc-if value=\"{{showFinish}}\" hint-placeholder-val=\"{{ false }}\">\n      <button class=\"buy\" aria-label=\"Finish the mission now\" onClick=\"{{finish}}\" style=\"position: absolute; right: 30px; top: 490px; width: 118px; height: 44px; border-radius: 12px; border: 2.5px solid #0B2A10; background: linear-gradient(180deg, #B8FF8A, #4FD060); color: #0B2A10; font-family: 'Luckiest Guy', cursive; font-size: 15px; line-height: 1; letter-spacing: .5px; box-shadow: 0 5px 0 #1E6A2A\">FINISH NOW<div style=\"font-family: 'Roboto Mono', monospace; font-size: 9.5px; font-weight: 700; margin-top: 2px\">ROBUX</div></button>\n    </sc-if>\n    <sc-if value=\"{{showCollect}}\" hint-placeholder-val=\"{{ false }}\">\n      <button class=\"buy\" aria-label=\"Collect what they brought back\" onClick=\"{{collect}}\" style=\"position: absolute; right: 30px; top: 486px; width: 140px; height: 60px; border-radius: 16px; border: 3px solid #2A1406; background: linear-gradient(180deg, #FFE27A, #FFB428 55%, #D98A10); color: #2A1406; font-family: 'Luckiest Guy', cursive; font-size: 22px; letter-spacing: 1.5px; box-shadow: 0 6px 0 #7A4A08; animation: pulse 1.1s ease-in-out infinite\">COLLECT</button>\n    </sc-if>\n  </div>\n\n  <!-- demo controls: these are for this board only, the game has no such buttons -->\n  <div style=\"position: absolute; left: 420px; top: 14px; display: flex; align-items: center; gap: 8px\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; color: #8FA0C2\">DEMO</div>\n    <button class=\"soft\" aria-label=\"Demo: three hours later\" onClick=\"{{demoLater}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px dashed rgba(160,185,230,.5); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">3 HOURS LATER</button>\n    <button class=\"soft\" aria-label=\"Demo: beat the next boss\" onClick=\"{{demoBoss}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px dashed rgba(160,185,230,.5); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">{{demoBossText}}</button>\n  </div>\n\n  <sc-if value=\"{{showTip}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 170px; top: 132px; width: 540px; text-align: center; font-size: 14px; font-weight: 800; color: #FFF3D0; text-shadow: 0 1px 8px #05060E, 0 0 3px #05060E; pointer-events: none\">{{tipText}}</div>\n  </sc-if>\n</div>", "props": {"sound": true}, make: function () { return (class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {"cabin": "assets/ed54af68add5f22608383092a10a5d7e.jpg", "crew": "assets/04000f7bd7fa1808aed305b7e6db3c0b.webp", "sfx": {"ui_tap": "assets/s_tap.wav", "roll_start": "assets/baf9b9db33f2ca6cec6f0d68632b568c.webm", "ring_lock": "assets/19c0841721af5a66946ddfa4a68c110a.webm", "hum": "assets/056e52f72cf1fe20faf1d516ed577901.webm", "reveal_low": "assets/14705d687f15988be0969ec1569402db.webm", "ding": "assets/s_plink.wav", "reveal_rare": "assets/f9ae34ff0b201cb7f09998491b7d7579.webm", "reveal_epic": "assets/288e281cdb64355c546a5e8f139d47ce.webm", "reveal_legend": "assets/fd1c7003b07ea1b4bf6ffbe25e432974.webm", "reveal_mythic": "assets/82a17d9ea473e30f67d25e691c9968d8.webm", "heartbeat": "assets/e5694d457665304990e481f90dc13419.webm", "cut": "assets/109d65033d55efddd508afac789c53b5.webm", "morph": "assets/a92f05cc1f5cd299fd8910bf92b2b3bc.webm", "ignite": "assets/40a4bd79c1891753441012c654666497.webm", "drum": "assets/ef3de6587636a210467fc978b1b9c66b.webm", "hit": "assets/a815fcae6123424c7a4be92853f7abfd.webm", "glory": "assets/32776c6c6b6c96808744ca93243b4e25.webm", "el_bomb": "assets/c9983841b68bd73b4f2d660db26509fe.webm", "el_flower": "assets/15a57d470a8b0e69b533e8eef711defe.webm", "el_ice": "assets/b733e8bc225f786d3bad4c983803b966.webm", "el_fire": "assets/55af862b49462bb37e90f60ec98629e5.webm", "el_dark": "assets/4c0eb281f1afc523893f70f754f0f9f2.webm", "el_bolt": "assets/6d3ba0d840c3e9830a9fd12e88a05c9f.webm", "stash": "assets/6b106dad710eb77f584c082080c92661.webm", "eat": "assets/c0c31991eb671834379c2f21d3e1515c.webm", "power": "assets/48ba821a1f19502f5afad0b64625741a.webm", "letgo": "assets/415caa1e26ae302b8d9c88b70d0476b5.webm", "unlock": "assets/fbdfac9df0440b0785bf552aebe831ce.webm", "coins": "assets/s_pour.mp3", "luck_on": "assets/3b9cacf1e61941fa3be21c5dca1f574f.webm", "slam": "assets/051db2db4dbd300d92311e7986107b51.webm", "horn": "assets/4ddce63459683a1c630ee3cf141c4494.webm", "fanfare": "assets/aa56bee6cee687bb2303c230f8602f69.webm", "plop": "assets/c2ced6a455e55b03c671ca1d59e2a27d.webm", "splash": "assets/331db5bfe2e0a67d085fd2e92a500f5c.webm", "reel": "assets/0212d80df011e89ea62dbd9abda3ea00.webm", "cast": "assets/4c3060098281ce6c85df9f101e3668f5.webm"}};
    // the game's crew (docs/game/10-crew.md): name, the boss that brings them, how many bosses that is, what they do while in a slot, a short form of it,
    // then their three missions: cost, Beli they bring (low, high), chance of a gear piece in percent, what else
    this.M = [
      { n: 'Swordsman', boss: 'Captain Ironaxe', need: 1, pas: '+10% damage in fights', tag: '+10% DAMAGE', cost: [2000, 8000, 25000], beli: [[100e3, 220e3], [500e3, 1e6], [1.6e6, 3.2e6]], gear: [20, 45, 85], ex: ['', '', '+1 Style roll'] },
      { n: 'Navigator', boss: 'The Clown', need: 2, pas: '+8% Beli from jobs, fights and missions', tag: '+8% BELI', cost: [2000, 8000, 25000], beli: [[200e3, 400e3], [900e3, 1.8e6], [3.2e6, 6.4e6]], gear: [15, 40, 70], ex: ['', '', '+1 Style roll'] },
      { n: 'Sniper', boss: 'The Black Cat', need: 3, pas: '+6% crit and +6 anti-dodge', tag: '+6% CRIT', cost: [2000, 8000, 25000], beli: [[150e3, 320e3], [700e3, 1.4e6], [2.4e6, 4.8e6]], gear: [18, 40, 75], ex: ['', '', '+1 Fruit roll'] },
      { n: 'Cook', boss: 'The Armored Pirate', need: 4, pas: '+8% training speed', tag: '+8% TRAINING', cost: [2000, 8000, 25000], beli: [[120e3, 260e3], [600e3, 1.2e6], [2e6, 4e6]], gear: [15, 35, 70], ex: ['training x1.20 for 30 min', 'training x1.35 for 90 min', 'training x1.50 for 4 h, +1 Style roll'] },
      { n: 'Marine Captain', boss: 'The Smoke Marine', need: 6, pas: '+15% Haki training', tag: '+15% HAKI', cost: [10000, 40000, 120000], beli: [[1e6, 2e6], [4.5e6, 9e6], [16e6, 32e6]], gear: [15, 40, 75], ex: ['', '', '+1 Bloodline roll'] },
      { n: 'Doctor', boss: 'The Tin King', need: 7, pas: 'heals 2% of your HP every round of a fight', tag: 'HEALS YOU', cost: [30000, 100000, 350000], beli: [[3e6, 6e6], [13e6, 26e6], [48e6, 96e6]], gear: [18, 40, 80], ex: ['', '', '+1 Fruit roll'] },
      { n: 'Archaeologist', boss: 'The Sand Warlord', need: 8, pas: 'a 6th move slot in fights', tag: '+1 MOVE SLOT', cost: [80000, 300000, 1e6], beli: [[8e6, 16e6], [33e6, 66e6], [120e6, 240e6]], gear: [18, 42, 80], ex: ['', '', '+1 Bloodline roll'] },
      { n: 'Shipwright', boss: 'The Leopard Assassin', need: 10, pas: 'your moves come back one round sooner', tag: 'FASTER MOVES', cost: [200000, 800000, 2.5e6], beli: [[10e6, 20e6], [45e6, 90e6], [160e6, 320e6]], gear: [18, 42, 80], ex: ['', '', '+1 Weapon roll'] },
      { n: 'Surgeon', boss: 'The Shadow Warlord', need: 11, pas: '+12% crit', tag: '+12% CRIT', cost: [500000, 2e6, 6e6], beli: [[20e6, 40e6], [90e6, 180e6], [320e6, 640e6]], gear: [20, 45, 85], ex: ['', '', '+1 Fruit roll'] },
      { n: 'Knight of the Sea', boss: 'The Soul Empress', need: 17, pas: '+8% defense and +6% HP', tag: '+8% DEFENSE', cost: [1e6, 4e6, 12e6], beli: [[40e6, 80e6], [165e6, 330e6], [580e6, 1.16e9]], gear: [20, 45, 85], ex: ['', '', '+1 Bloodline roll'] }];
    this.M = this.M.filter(function (m) { return m.n !== 'Marine Captain' && m.n !== 'Surgeon'; }); var PIC = [0, 1, 2, 3, 5, 6, 7, 9]; for (var pk = 0; pk < this.M.length; pk++) this.M[pk].pic = PIC[pk]; this.M[0].baked = 1; this.M[0].anim = 0; this.M[1].baked = 1; this.M[1].anim = 1; this.M[2].baked = 1; this.M[2].anim = 2; this.M[2].fx = -0.0449; this.M[0].fx = 0.0957; this.M[1].fx = 0.0586;      // baked = a new figure that arrives already lit for this room
    this.T = [['SHORT', 1], ['MEDIUM', 3], ['LONG', 8]];      // the three missions: name, hours (real time: they finish while you are away)
    this.BOSSES = ['Captain Ironaxe', 'The Clown', 'The Black Cat', 'The Armored Pirate', 'Shark Captain', 'The Smoke Marine', 'The Tin King', 'The Sand Warlord', 'The Thunder God', 'The Leopard Assassin', 'The Shadow Warlord', 'The Light Admiral', 'The Magma Admiral', 'The Steroid Shark', 'The Gas Scientist', 'The String Warlord', 'The Soul Empress', 'The Dragon Emperor'];
    this.SP = [[184, 361], [176, 326], [200, 350], [244, 344], [243, 372], [233, 372], [244, 296], [234, 372]];      // each figure's size inside its 256 x 384 cell
    this.FRONT = [150, 320, 490, 660]; this.FY = 612; this.BY = 468;      // where the four crew places are, the floor line of the front row and of the back row
    this.B = 4; this.slots = [0, -1, -1, -1]; this.open = 1; this.pass4 = false; this.sel = 0; this.wallet = window.WALLET; this.shown = this.wallet;
    this.mis = {}; this.skew = 0; this.haul = null; this.fig = []; this.numList = []; this.gp = []; this.fxs = []; this.tip = { text: 'Tap a crew member.', until: 9000 }; this.walAt = -9999; this.selAt = -9999; this.joinAt = -9999; this.joinWho = -1;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 4242;
    for (var i = 0; i < this.M.length; i++) { var p = this.spot(i); this.fig.push({ x: p[0], y: p[1], h: p[2], a: p[3] }); }
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onMain = function (e) { self.grab(e); self.equip(); };
    this.onSend = [0, 1, 2].map(function (t) { return function (e) { self.grab(e); self.send(t); }; });
    this.onCollect = function (e) { self.grab(e); self.collect(self.sel); };
    this.onPass = function (e) { self.grab(e); self.pass4 = true; self.snd('unlock', 0.6); self.snd('coins', 0.45, 1, 0.3); self.say('Fourth slot open. In the game this is the +1 Crew Slot pass: one more passive, one more mission at a time.'); };
    this.onLater = function (e) { self.grab(e); self.skew += 3 * 3600000; self.snd('ui_tap', 0.35); self.say('Three hours later.'); };
    this.onBoss = function (e) { self.grab(e); self.beatBoss(); };
    this.onFinish = function (e) { self.grab(e); var m = self.mis[self.sel]; if (m && self.now() < m.end) { m.end = self.now(); self.snd('unlock', 0.5); } };      // NEW RULE, the owner's to approve: pay Robux to bring one home now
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
  // THE CREW QUARTERS STAGE (methods of the board's Component class; build.py pastes this file into it)
  // The painted cabin with the crew standing in it. Each figure is a render drawn live and RE-LIT for this room:
  // darkened to the cabin's night, warmed by the lanterns, with a rim of lantern light on the side that faces
  // them and a shadow on the floor, so it stands in the painting instead of lying on top of it. Board pixels.
  // In Roblox: the painting as an image, each crew member as a ViewportFrame rig (or an image with a tint and a
  // second rim-light image), the shadows and glows as UI images.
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
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim,uT;uniform vec3 uP1,uP2;varying vec2 vUv;void main(){vec2 uv=vec2(vUv.x,1.-vUv.y),p=uv*vec2(1280.,720.);float m=max(1.-smoothstep(uP1.z-9.,uP1.z,length(p-uP1.xy)),1.-smoothstep(uP2.z-9.,uP2.z,length(p-uP2.xy)));uv+=m*vec2(sin(uT*.6)*.0025,sin(uT*.85)*.0075+sin(p.x*.3+uT*2.2)*.0012);gl_FragColor=vec4(texture2D(uTex,uv).rgb*uDim,1.);}');
    // one crew member. uR: middle and size in pixels. uUV: its cell of the sheet. uTint: the room's light on it. uRimCol: lantern light on the edge that faces it. uSil: 1 = not recruited yet, a dark shape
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
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = this.A.cabin; }
    this.tAnim = []; ['assets/x_swordsman_idle.png', 'assets/x_navigator_idle.png', 'assets/x_sniper_idle.png'].forEach(function (src, k) { var tx = gl.createTexture(); self.tAnim[k] = tx; gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      if (typeof Image !== 'undefined') { var ia = new Image(); ia.onload = function () { gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ia); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; ia.src = src; } });
    this.tCrew = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tCrew); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    if (typeof Image !== 'undefined') { var ic = new Image(); ic.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tCrew); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ic); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; ic.src = this.A.crew; }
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
    u = use(this.pImg); tex(u.uTex, 0, this.tBg); gl.uniform1f(u.uDim, S.dim); gl.uniform1f(u.uT, S.t); gl.uniform3fv(u.uP1, S.port[0]); gl.uniform3fv(u.uP2, S.port[1]); quad(this.pImg);
    // the crew: a shadow under each, then the figures from the back of the room to the front
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pShad);
    for (var h = 0; h < S.crew.length; h++) { var sh = S.crew[h]; if (sh.a <= 0.01) continue; gl.uniform2f(u.uC, sh.x / 640 - 1, 1 - (sh.y - 3) / 360); gl.uniform2f(u.uS, sh.w * 0.46 / 640, sh.w * 0.11 / 360); gl.uniform1f(u.uA, 0.55 * sh.a); quad(this.pShad); }
    if (S.halo) { gl.blendFunc(gl.ONE, gl.ONE); u = use(this.pFx); var e0 = S.halo; gl.uniform2f(u.uC, e0.x / 640 - 1, 1 - e0.y / 360); gl.uniform2f(u.uS, e0.s / 640, e0.s / 360); gl.uniform1f(u.uRot, 0); gl.uniform3fv(u.uCol, e0.col); gl.uniform1f(u.uKind, 0); gl.uniform1f(u.uA, e0.a); gl.uniform1f(u.uK, 0); quad(this.pFx); }
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = use(this.pSpr); gl.uniformMatrix4fv(u.uO, false, this.O); tex(u.uTex, 0, this.tCrew); gl.uniform2f(u.uPx, 1 / 1280, 1 / 768);
    for (var k = 0; k < S.crew.length; k++) { var c = S.crew[k]; if (c.a <= 0.01) continue; gl.uniform4f(u.uR, c.x, c.y - c.h / 2, c.w, c.h); if (this.M[c.i].anim !== undefined) { var ft = S.t * 10 + c.i * 11, fr = Math.floor(ft) % 32; this._f2 = ft - Math.floor(ft); this._fn = (fr + 1) % 32; tex(u.uTex, 0, this.tAnim[this.M[c.i].anim]); gl.uniform2f(u.uPx, 1 / 2048, 1 / 1536); gl.uniform4f(u.uUV, (fr % 8) * 0.125, (fr >> 3) * 0.25, 0.125, 0.25); } else { tex(u.uTex, 0, this.tCrew); gl.uniform2f(u.uPx, 1 / 1280, 1 / 768); var pc = this.M[c.i].pic; gl.uniform4f(u.uUV, (pc % 5) * 0.2, (pc >= 5 ? 0.5 : 0), 0.2, 0.5); } gl.uniform1f(u.uRot, c.rot); gl.uniform3fv(u.uTint, c.tint); gl.uniform3fv(u.uRimCol, c.rim); gl.uniform1f(u.uA, c.a); gl.uniform1f(u.uSil, c.sil); gl.uniform3fv(u.uSilCol, c.silCol); gl.uniform1f(u.uLit, c.lit); quad(this.pSpr); if (this.M[c.i].anim !== undefined && this._f2 > 0.004) { gl.uniform4f(u.uUV, (this._fn % 8) * 0.125, (this._fn >> 3) * 0.25, 0.125, 0.25); gl.uniform1f(u.uA, c.a * this._f2); quad(this.pSpr); } }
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

  fmt(v) { v = Math.floor(v); if (v < 1e6) return v.toLocaleString('en-US'); if (v < 1e9) return (v / 1e6).toFixed(v < 1e7 ? 2 : 1) + 'M'; if (v < 1e12) return (v / 1e9).toFixed(v < 1e10 ? 2 : 1) + 'B'; return (v / 1e12).toFixed(2) + 'T'; }
  short(v) { return v < 1000 ? String(v) : v < 1e6 ? +(v / 1e3).toFixed(v < 1e5 ? 1 : 0) + 'K' : v < 1e9 ? +(v / 1e6).toFixed(v < 1e8 ? 1 : 0) + 'M' : +(v / 1e9).toFixed(2) + 'B'; }
  clockText(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  now() { return this.clock + this.skew; }
  owned(i) { return this.B >= this.M[i].need; }
  slotOf(i) { return this.slots.indexOf(i); }
  slotOpen(k) { return k < this.open || (k === 3 && this.pass4); }
  // 'locked' not recruited yet; 'bench' recruited, not in a slot; 'slot' in the crew, here; 'away' on a mission; 'back' returned with a haul
  status(i) { if (!this.owned(i)) return 'locked'; var m = this.mis[i]; if (m) return this.now() >= m.end ? 'back' : 'away'; return this.slotOf(i) >= 0 ? 'slot' : 'bench'; }
  // where a figure should stand: x, floor line, height, how visible
  spot(i) { var k = this.slotOf(i); if (k >= 0) return [this.FRONT[k], this.FY, 236, this.status(i) === 'away' ? 0.30 : 1];
    var nx = -1, n = 0, r = 0, j; for (j = 0; j < this.M.length; j++) if (!this.owned(j)) { nx = j; break; }
    if (!this.owned(i) && i !== nx) return [this.fig[i] ? this.fig[i].x : 700, this.BY, 158, 0];
    for (j = 0; j < this.M.length; j++) if (this.slots.indexOf(j) < 0 && (this.owned(j) || j === nx)) { if (j === i) r = n; n++; }
    return [215 + (r + 0.5) * 640 / Math.max(n, 4), this.BY + (r % 2 ? 12 : 0), 158, 1]; }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; this.forceUpdate(); }
  num(x, y, text, size, col, delay) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock + (delay || 0) }); if (this.numList.length > 8) this.numList.shift(); }
  tapAt(x, y) {   // a tap on the stage: the figure under it is picked (the front row is tried first)
    var best = -1, bd = 1e9; for (var i = 0; i < this.M.length; i++) { var f = this.fig[i]; if (f.a < 0.1) continue; var w = f.h * 256 / 384 * (f.h > 200 ? 0.5 : 0.75); if (x > f.x - w / 2 && x < f.x + w / 2 && y > f.y - f.h && y < f.y + 8) { var d = Math.abs(x - f.x) - (f.h > 200 ? 1000 : 0); if (d < bd) { bd = d; best = i; } } }
    if (best < 0) return; this.pick(best);
  }
  pick(i) { this.sel = i; this.selAt = this.clock; this.haul = null; this.snd('ui_tap', 0.4); if (this.status(i) === 'back') this.collect(i); this.forceUpdate(); }
  equip() {
    var i = this.sel, k = this.slotOf(i), st = this.status(i), M = this.M[i], j;
    if (st === 'locked') { this.snd('ui_tap', 0.45, 0.6); this.say('Beat ' + M.boss + ' and the ' + M.n + ' joins you.'); return; }
    if (k >= 0) { if (st !== 'slot') { this.snd('ui_tap', 0.45, 0.6); this.say('The ' + M.n + ' is on a mission and cannot leave the crew now.'); return; } this.slots[k] = -1; this.snd('letgo', 0.5); return; }
    for (j = 0; j < 4; j++) if (this.slotOpen(j) && this.slots[j] < 0) { this.slots[j] = i; this.snd('stash', 0.55); this.snd('ding', 0.3, 1.1, 0.15); return; }
    for (j = 0; j < 4; j++) if (this.slotOpen(j) && this.status(this.slots[j]) === 'slot') { this.slots[j] = i; this.snd('stash', 0.55); return; }      // every place taken: swap with one who is here
    this.snd('ui_tap', 0.45, 0.6); this.say('Everyone in your crew is away on a mission. Wait for one to come back.');
  }
  send(t) {
    var i = this.sel, M = this.M[i], st = this.status(i);
    if (st !== 'slot') { this.snd('ui_tap', 0.45, 0.6); this.say(st === 'bench' ? 'Put the ' + M.n + ' in your crew first.' : st === 'locked' ? 'Not recruited yet.' : 'Already on a mission.'); return; }
    if (this.wallet < M.cost[t]) { this.snd('ui_tap', 0.45, 0.6); this.say('This mission costs ' + this.fmt(M.cost[t]) + ' Beli.'); return; }
    this.wallet -= M.cost[t]; this.walAt = this.clock; this.mis[i] = { tier: t, end: this.now() + this.T[t][1] * 3600000 }; this.haul = null;
    var f = this.fig[i]; for (var q = 0; q < 46; q++) { var life = 0.55 + this.rand() * 0.5, sx = f.x + (this.rand() - 0.5) * 90, sy = f.y - this.rand() * f.h; this.gp.push({ x: sx, y: sy, vx: (300 - sx) / life, vy: (236 - sy) / life, g: 0, s: 4 + this.rand() * 5, c: [0.6, 0.8, 1], a: 1, l: 0, m: life }); }      // off through the porthole, out to sea
    this.fxs.push({ x: f.x, y: f.y - f.h * 0.5, s: 300, kind: 1, col: [0.6, 0.8, 1], at: this.clock, life: 600 }); this.fxs.push({ x: 300, y: 236, s: 170, kind: 0, col: [0.7, 0.85, 1], at: this.clock + 500, life: 900 });
    this.snd('letgo', 0.5); this.snd('coins', 0.3, 1.2, 0.05); this.say('The ' + M.n + ' is off. Back in ' + this.T[t][1] + (this.T[t][1] === 1 ? ' hour' : ' hours') + ', also if you leave the game.');
  }
  collect(i) {   // the game's rule: Beli between the low and the high, a chance of gear, the extra of a long mission
    var m = this.mis[i], M = this.M[i]; if (!m || this.now() < m.end) return;
    var t = m.tier, lo = M.beli[t][0], hi = M.beli[t][1], nav = this.slotOf(1) >= 0 ? 1.08 : 1, beli = Math.floor((lo + this.rand() * (hi - lo)) * nav), gear = this.rand() * 100 < M.gear[t], f = this.fig[i];
    delete this.mis[i]; this.wallet += beli; this.walAt = this.clock + 300; this.shake = 6; this.sel = i;
    this.haul = { beli: beli, gear: gear, ex: M.ex[t], who: M.n, at: this.clock };
    this.num(f.x - 60, f.y - 290, '+' + this.fmt(beli), 38, '#FFE7A0', 0); if (gear) this.num(f.x - 60, f.y - 250, '+1 GEAR', 26, '#AF5AFF', 350); if (M.ex[t]) this.num(f.x - 60, f.y - 215, M.ex[t].toUpperCase(), 22, '#7BF0A4', gear ? 700 : 350);
    for (var q = 0; q < 40; q++) { var a = -1.57 + (this.rand() - 0.5) * 2.2, v = 200 + this.rand() * 360; this.gp.push({ x: f.x, y: f.y - 120, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, s: 5 + this.rand() * 6, c: [1, 0.8, 0.35], a: 1, l: 0, m: 0.6 + this.rand() * 0.5 }); }
    this.fxs.push({ x: f.x, y: f.y - 120, s: 300, kind: 1, col: [1, 0.82, 0.4], at: this.clock, life: 650 });
    this.snd('coins', 0.5); this.snd('ding', 0.35, 1, 0.3); if (gear) this.snd('reveal_epic', 0.45, 1, 0.35); if (M.ex[t]) this.snd('reveal_rare', 0.4, 1, gear ? 0.7 : 0.35);
  }
  beatBoss() {   // DEMO: what this page does when a boss falls somewhere else in the game
    if (this.B >= this.BOSSES.length) return;
    var name = this.BOSSES[this.B]; this.B++; var got = -1; for (var i = 0; i < this.M.length; i++) if (this.M[i].need === this.B) got = i;
    if (got >= 0) { this.sel = got; this.joinAt = this.clock; this.joinWho = got; this.haul = null; this.snd('unlock', 0.5); this.snd('glory', 0.4, 1, 0.15); this.say(name + ' beaten. The ' + this.M[got].n + ' joins your crew.'); }
    else { this.snd('ui_tap', 0.4); this.say(name + ' beaten. Nobody joins after this one.'); }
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
    var c = this.clock, i;
    this.shake *= Math.pow(0.02, dt);
    for (i = 0; i < this.M.length; i++) { var f = this.fig[i], p = this.spot(i), e = Math.min(1, dt * 5.5); f.x += (p[0] - f.x) * e; f.y += (p[1] - f.y) * e; f.h += (p[2] - f.h) * e; f.a += (p[3] - f.a) * Math.min(1, dt * 7); }
    var out = []; for (i = 0; i < this.gp.length; i++) { var q = this.gp[i]; q.l += dt; if (q.l >= q.m) continue; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; out.push(q); } this.gp = out;
    this.fxs = this.fxs.filter(function (x) { return c - x.at < x.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1700; });
    if (c >= this.walAt) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 8); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    for (var w in this.mis) { var mm2 = this.mis[w]; if (!mm2.told && this.now() >= mm2.end) { mm2.told = true; var bf = this.fig[w]; this.fxs.push({ x: bf.x, y: bf.y - bf.h * 0.5, s: 340, kind: 1, col: [1, 0.85, 0.45], at: c, life: 700 }); this.snd('ding', 0.4, 1.2); this.snd('stash', 0.4, 1, 0.1); } }
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (x) { return Math.max(0, Math.min(1, x)); }, self = this, i;
    var S = { dim: 1, t: t, port: [[300, 231, 37], [800, 229, 40]], crew: [], fx: [], zoom: 1.0, focus: [640, 360], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0, flashCol: [1, 0.86, 0.5], vig: 0.35, shock: [0, 0, 9, 0], bloom: 0.7 };
    var order = []; for (i = 0; i < this.M.length; i++) order.push(i); order.sort(function (a, b) { return self.fig[a].y - self.fig[b].y || a - b; });
    var nx = -1; for (i = 0; i < this.M.length; i++) if (!this.owned(i)) { nx = i; break; }
    for (var o = 0; o < order.length; o++) { i = order[o]; var f = this.fig[i], st = this.status(i), front = f.h > 200, isSel = i === this.sel, sp = cl(1 - (c - this.selAt) / 260) * (isSel ? 1 : 0), jn = i === this.joinWho ? cl(1 - (c - this.joinAt) / 900) : 0;
      var lx = cl(1 - Math.abs(f.x - 230) / 620), warm = 0.55 + 0.35 * lx + (front ? 0.12 : 0), br = front ? 1 : 0.74;      // nearer the left lantern is warmer; the back row sits in the dark of the room
      S.crew.push({ i: i, x: f.x - (self.M[i].fx || 0) * f.h * 256 / 384, y: f.y + (st === 'back' ? -5 * Math.abs(Math.sin(t * 6)) : 0), w: f.h * 256 / 384 * (1 + 0.05 * sp + 0.012 * Math.sin(t * 1.7 + i)), h: f.h * (1 + 0.07 * sp + 0.014 * Math.sin(t * 2.1 + i * 1.3) + 0.25 * jn * jn), rot: 0.012 * Math.sin(t * 1.3 + i * 2),
        tint: [br * (0.62 + 0.42 * warm), br * (0.56 + 0.30 * warm), br * (0.62 + 0.10 * warm)], rim: st === 'locked' ? (i === nx ? [1.0, 0.75, 0.3] : [0.30, 0.44, 0.78]) : st === 'away' ? [0.5, 0.7, 1] : [1.0, 0.62, 0.22], a: f.a, sil: st === 'locked' || st === 'away' ? 1 : 0,
        silCol: st === 'away' ? [0.30, 0.46, 0.80] : i === nx ? [0.10, 0.09, 0.10] : [0.045, 0.065, 0.13], lit: (isSel ? 0.20 + 0.06 * Math.sin(t * 4) : 0) + 0.6 * jn }); if (self.M[i].baked && st !== 'locked' && st !== 'away') { var lc = S.crew[S.crew.length - 1]; lc.tint = [br, br, br]; lc.rim = [lc.rim[0] * 0.35, lc.rim[1] * 0.35, lc.rim[2] * 0.35]; lc.lit *= 0.3; } }
    var sf = this.fig[this.sel]; if (sf.a > 0.3) S.halo = { x: sf.x, y: sf.y - sf.h * 0.52, s: sf.h * 0.95, col: [1, 0.72, 0.32], a: (window.GLOWA || 0.34) * (1 + 0.15 * Math.sin(t * 3)) };
    var L = [[226, 196, 1.2], [732, 232, 0.5], [900, 250, 0.6], [1134, 190, 1.0], [542, 302, 0.55], [1100, 430, 0.9]];      // the lanterns, the candle and the stove of the painting
    for (i = 0; i < L.length; i++) S.fx.push({ x: L[i][0], y: L[i][1], s: 150 * L[i][2], kind: 0, col: [1, 0.55, 0.16], a: 0.22 + 0.06 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 3.1 + i) });
    for (i = 0; i < this.fxs.length; i++) { var x = this.fxs[i], fk = (c - x.at) / x.life; if (fk < 0) continue; S.fx.push({ x: x.x, y: x.y, s: x.s, kind: x.kind, col: x.col, a: (1 - fk) * 0.8, k: fk * 0.95 }); }
    if (this.joinWho >= 0 && c - this.joinAt < 900) { var jf = this.fig[this.joinWho], jk = (c - this.joinAt) / 900; S.fx.push({ x: jf.x, y: jf.y - jf.h * 0.5, s: 320, kind: 1, col: [1, 0.85, 0.5], a: 1 - jk, k: jk * 0.9 }); S.flash = 0.25 * (1 - jk) * (1 - jk); }
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, M = this.M, T = this.T, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var i = this.sel, S = M[i], st = this.status(i), k = this.slotOf(i), mi = this.mis[i], now = this.now(), wp = cl(1 - Math.abs(c - this.walAt - 150) / 300), own = 0, nx = -1;
    for (var q = 0; q < M.length; q++) { if (this.owned(q)) own++; else if (nx < 0) nx = q; }
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406', plain = 'background:rgba(10,14,30,.88);color:#8FA0C2;border:2px solid rgba(160,185,230,.35)';
    var rings = this.FRONT.map(function (x, s) { var op = self.slotOpen(s), who = self.slots[s], lab = op ? (who >= 0 ? '' : 'SLOT ' + (s + 1) + '  ·  EMPTY') : s === 3 ? 'ONE MORE PASSIVE' + String.fromCharCode(10) + 'ONE MORE MISSION' : 'SLOT ' + (s + 1) + '  ·  LOCKED' + String.fromCharCode(10) + 'CREW PERMIT UPGRADE';
      return { style: 'left:' + x + 'px;top:' + (self.FY - 2) + 'px;' + (op ? 'border:2.5px solid rgba(255,196,64,' + (who >= 0 ? 0.85 : 0.45 + 0.2 * Math.sin(t * 3 + s)).toFixed(2) + ');background:radial-gradient(ellipse,rgba(255,196,64,.22),rgba(255,196,64,0) 70%);box-shadow:0 0 ' + (who >= 0 ? 16 : 6) + 'px rgba(255,180,40,.5)' : 'border:2px dashed rgba(160,185,230,.35);background:rgba(6,10,24,.35)'),
        label: lab, labelStyle: 'left:' + x + 'px;top:' + (self.FY - (op ? 34 : 46)) + 'px;color:' + (op ? '#FFE7A0' : '#8FA0C2') + ';text-shadow:0 1px 6px #05060E;' + (op && who >= 0 ? 'display:none' : '') }; });
    var tags = [];
    for (var s2 = 0; s2 < 4; s2++) { var w = this.slots[s2]; if (w < 0) continue; var ws = this.status(w), f = this.fig[w];
      if (ws === 'away') tags.push({ text: 'BACK IN ' + this.clockText(this.mis[w].end - now), style: 'left:' + this.FRONT[s2] + 'px;top:' + (this.FY + 4) + 'px;background:rgba(6,10,24,.92);color:#BFD8FF;border:1.5px solid rgba(150,190,255,.6)' });
      else if (ws === 'back') tags.push({ text: 'BACK!  TAP', style: 'left:' + f.x.toFixed(0) + 'px;top:' + (f.y - f.h - 30).toFixed(0) + 'px;background:#FFC440;color:#2A1406;border:2px solid #2A1406;box-shadow:0 0 ' + (14 + 6 * Math.sin(t * 6)).toFixed(0) + 'px #FFC440;transform:translateX(-50%) scale(' + (1 + 0.08 * Math.sin(t * 6)).toFixed(3) + ')' });
      else tags.push({ text: M[w].tag, style: 'left:' + this.FRONT[s2] + 'px;top:' + (this.FY + 4) + 'px;background:rgba(6,10,24,.92);color:#7BF0A4;border:1.5px solid rgba(123,240,164,.6)' }); }
    if (nx >= 0) { var nf = this.fig[nx]; tags.push({ text: 'NEXT  ·  BEAT ' + M[nx].boss.toUpperCase(), style: 'left:' + Math.max(110, Math.min(740, nf.x)).toFixed(0) + 'px;top:' + (nf.y - nf.h - 28).toFixed(0) + 'px;font-size:11px;background:rgba(40,26,4,.92);color:#FFE7A0;border:1.5px solid rgba(255,196,64,.7);box-shadow:0 0 ' + (8 + 4 * Math.sin(t * 3)).toFixed(0) + 'px rgba(255,196,64,.5)' }); }
    var mis = T.map(function (tt, n) { var can = st === 'slot', afford = self.wallet >= S.cost[n];
      return { box: 'top:' + (232 + n * 78) + 'px;' + (st === 'locked' ? 'opacity:.45' : ''), name: tt[0] + '  ·  ' + tt[1] + (tt[1] === 1 ? ' HOUR' : ' HOURS'), pay: self.short(S.beli[n][0]) + ' to ' + self.short(S.beli[n][1]) + ' Beli', extra: S.gear[n] + '% gear' + (S.ex[n] ? '  ·  ' + S.ex[n] : ''),
        tap: self.onSend[n], btnText: mi && mi.tier === n ? (st === 'back' ? 'DONE' : 'AWAY') : 'SEND', cost: mi && mi.tier === n ? '' : self.short(S.cost[n]) + ' Beli', btn: can && afford ? gold : mi && mi.tier === n ? 'background:rgba(123,240,164,.14);color:#7BF0A4;border:2px solid rgba(123,240,164,.6)' : plain }; });
    var H = this.haul, stTitle, stBig, stSmall, stBox, stTitleStyle = 'color:#A9BBDB', stBigStyle = 'color:#EEF2F8';
    if (st === 'away') { stTitle = 'ON A ' + T[mi.tier][0] + ' MISSION  ·  BACK IN'; stBig = this.clockText(mi.end - now); stSmall = 'The passive keeps working.'; stBox = 'background:rgba(255,255,255,.05);border:1.5px solid rgba(160,185,230,.3)'; }
    else if (st === 'back') { stTitle = 'BACK FROM THE MISSION'; stBig = 'A HAUL'; stSmall = 'Collect it.'; stBox = 'background:rgba(40,26,4,.9);border:1.5px solid #FFC440;box-shadow:0 0 ' + (16 + 6 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,196,64,.5)'; stTitleStyle = 'color:#FFC440'; stBigStyle = 'color:#FFE7A0'; }
    else if (H) { stTitle = 'THE ' + H.who.toUpperCase() + ' BROUGHT BACK'; stBig = '+' + this.fmt(H.beli) + ' BELI'; stSmall = (H.gear ? '+1 gear piece' : 'no gear this time') + (H.ex ? '  ·  ' + H.ex : ''); stBox = 'background:rgba(123,240,164,.10);border:1.5px solid rgba(123,240,164,.6)'; stTitleStyle = 'color:#7BF0A4'; stBigStyle = 'color:#FFE7A0'; }
    else { stTitle = 'MISSIONS RUN IN REAL TIME'; stBig = st === 'slot' ? 'READY' : st === 'bench' ? 'NOT IN THE CREW' : 'NOT RECRUITED'; stSmall = st === 'slot' ? 'Send them and come back later.' : st === 'bench' ? 'Only crew in a slot can be sent.' : 'Beat ' + S.boss + '.'; stBox = 'background:rgba(255,255,255,.04);border:1.5px solid rgba(160,185,230,.22)'; stBigStyle = 'color:' + (st === 'slot' ? '#7BF0A4' : '#8FA0C2'); }
    var free = -1; for (var z = 0; z < 4; z++) if (this.slotOpen(z) && this.slots[z] < 0) { free = z; break; }
    return {
      tabs: this.tabs, rings: rings, tags: tags, mis: mis, bgStyle: 'background-image:url(' + this.A.cabin + ')',
      nums: this.numList.map(function (n) { var kk = (c - n.at) / 1700; if (kk < 0) return { text: '', style: none }; var pop = cl(kk / 0.07); return { text: n.text, style: 'left:' + n.x.toFixed(0) + 'px;top:' + (n.y - 34 * kk).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - kk) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pop + 0.3 * Math.max(0, 1 - kk / 0.15)).toFixed(2) + ')' }; }),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * wp).toFixed(3) + ')',
      crewCount: 'YOUR CREW  ·  ' + own + ' OF ' + M.length, nextText: nx >= 0 ? 'BEAT BOSSES TO RECRUIT THE REST' : 'EVERYONE IS ABOARD',
      showPass: !this.pass4 && this.open < 4, passTap: this.onPass,
      panel: 'border-color:' + (st === 'locked' ? 'rgba(160,185,230,.3)' : 'rgba(255,196,64,.45)'), selName: S.n.toUpperCase(),
      selLine: st === 'locked' ? 'NOT RECRUITED  ·  BEAT ' + S.boss.toUpperCase() : st === 'bench' ? 'RECRUITED  ·  NOT IN YOUR CREW' : 'IN YOUR CREW  ·  SLOT ' + (k + 1) + (st === 'away' ? '  ·  AWAY' : st === 'back' ? '  ·  BACK' : ''), selLineStyle: 'color:' + (st === 'locked' ? '#FF9A8A' : st === 'bench' ? '#A9BBDB' : '#7BF0A4'),
      pasBox: 'background:' + (k >= 0 ? 'rgba(123,240,164,.10)' : 'rgba(255,255,255,.05)') + ';border:1.5px solid ' + (k >= 0 ? 'rgba(123,240,164,.55)' : 'rgba(160,185,230,.25)'), pasTitle: k >= 0 ? 'ACTIVE NOW, ALSO WHILE AWAY' : 'WHILE IN YOUR CREW', pasText: S.pas.charAt(0).toUpperCase() + S.pas.slice(1),
      mainTap: this.onMain, mainText: st === 'locked' ? 'LOCKED' : k >= 0 ? 'TAKE OUT OF THE CREW' : 'PUT IN THE CREW', mainSub: st === 'locked' ? 'BEAT ' + S.boss.toUpperCase() : k >= 0 ? (st === 'slot' ? 'THE PASSIVE STOPS' : 'NOT WHILE ON A MISSION') : free >= 0 ? 'GOES IN SLOT ' + (free + 1) : 'SWAPS WITH ONE WHO IS HERE',
      mainStyle: k >= 0 || st === 'locked' ? plain : gold + ';animation:pulse 1.3s ease-in-out infinite',
      misTitle: 'SEND ON A MISSION', stTitle: stTitle, stBig: stBig, stSmall: stSmall, stBox: stBox, stTitleStyle: stTitleStyle, stBigStyle: stBigStyle, showCollect: st === 'back', collect: this.onCollect, showFinish: st === 'away', finish: this.onFinish,
      demoLater: this.onLater, demoBoss: this.onBoss, demoBossText: this.B < this.BOSSES.length ? 'BEAT ' + this.BOSSES[this.B].toUpperCase() : 'ALL BOSSES BEATEN',
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}); } };
