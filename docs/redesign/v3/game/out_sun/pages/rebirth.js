PAGES["rebirth"] = {"head": "\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Luckiest+Guy&amp;family=Michroma&amp;family=Roboto+Mono:wght@500;700&amp;family=Figtree:wght@600;700;800;900&amp;display=swap\" rel=\"stylesheet\">\n<style>\nbody{margin:0;background:#000}\nbutton{font-family:inherit;cursor:pointer}\n.buy{transition:transform .14s cubic-bezier(.2,1.6,.4,1),filter .14s}.buy:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.12)}.buy:active{transform:translateY(3px) scale(.95)}\n.soft{transition:filter .14s,transform .14s}.soft:hover{filter:brightness(1.3)}.soft:active{transform:scale(.94)}\n.nv{transition:transform .22s cubic-bezier(.2,1.7,.4,1)}.nv:hover{transform:translateY(-8px) scale(1.12)}\n</style>\n", "tpl": "\n\n<div style=\"width: 1280px; height: 720px; position: relative; overflow: hidden; background: #05070F; color: #EEF2F8; font-family: Figtree, system-ui, sans-serif; user-select: none\">\n\n  <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; background-size: 100% 100%; {{bgStyle}}\"></div>      <!-- the painting as a plain picture: seen until the live stage has started, and if it cannot start -->\n  <canvas id=\"gx\" width=\"1280\" height=\"720\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px\"></canvas>\n\n  <!-- what you have so far -->\n  <div style=\"position: absolute; left: 22px; top: 14px; pointer-events: none; {{uiStyle}}\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 3px; font-weight: 700; color: #FFE7A0; text-shadow: 0 1px 6px #05060E\">{{haveTitle}}</div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 34px; line-height: 1; letter-spacing: 1px; margin-top: 5px; color: #fff; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; transform-origin: 0 50%; {{haveStyle}}\">{{haveText}}</div>\n  </div>\n\n  <!-- the two views of this page -->\n  <div style=\"position: absolute; left: 960px; top: 14px; display: flex; gap: 8px; {{uiStyle}}\">\n    <button class=\"soft\" aria-label=\"Rebirth\" onClick=\"{{tabRebirth}}\" style=\"height: 34px; width: 120px; border-radius: 10px; font-family: 'Luckiest Guy', cursive; font-size: 15px; letter-spacing: 1px; {{tabAStyle}}\">REBIRTH</button>\n    <button class=\"soft\" aria-label=\"Points shop\" onClick=\"{{tabShop}}\" style=\"height: 34px; width: 172px; border-radius: 10px; font-family: 'Luckiest Guy', cursive; font-size: 15px; letter-spacing: 1px; {{tabBStyle}}\">{{shopTabText}}</button>\n  </div>\n\n  <!-- REBIRTH -->\n  <sc-if value=\"{{showMain}}\" hint-placeholder-val=\"{{ true }}\">\n    <div style=\"position: absolute; left: 648px; top: 58px; width: 614px; height: 580px; {{uiStyle}}\">\n      <div style=\"position: absolute; left: 12px; top: 0; font-family: 'Luckiest Guy', cursive; font-size: 58px; line-height: 1; letter-spacing: 2px; white-space: nowrap; -webkit-text-stroke: 5px #1A0F04; paint-order: stroke fill; {{titleStyle}}\">{{title}}</div>\n      <!-- the long road: three rebirths, then the New World -->\n      <div style=\"position: absolute; left: 340px; top: 32px; width: 262px; height: 3px; background: rgba(160,185,230,.3)\"></div>\n      <sc-for list=\"{{track}}\" as=\"k\" hint-placeholder-count=\"4\"><div style=\"position: absolute; top: 14px; width: 38px; height: 38px; border-radius: 50%; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-family: 'Luckiest Guy', cursive; font-size: 18px; {{k.style}}\">{{k.text}}</div></sc-for>\n      <div style=\"position: absolute; left: 340px; top: 58px; width: 262px; text-align: right; font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; color: #A9BBDB; text-shadow: 0 1px 6px #05060E\">{{trackText}}</div>\n\n      <div style=\"position: absolute; left: 12px; top: 80px; font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 3px; font-weight: 700; color: #FFE7A0; text-shadow: 0 1px 6px #05060E\">YOU GET</div>\n      <sc-for list=\"{{gets}}\" as=\"g\" hint-placeholder-count=\"3\">\n        <div style=\"position: absolute; top: 98px; width: 190px; height: 98px; border-radius: 14px; box-sizing: border-box; background: rgba(8,12,26,.78); border: 1.5px solid rgba(255,196,64,.5); text-align: center; backdrop-filter: blur(5px); {{g.style}}\">\n          <div style=\"font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; color: #A9BBDB; margin-top: 11px\">{{g.label}}</div>\n          <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 40px; line-height: 1; letter-spacing: 1px; color: #FFE7A0; margin-top: 5px; white-space: nowrap\">{{g.big}}</div>\n          <div style=\"font-size: 11.5px; font-weight: 800; color: #C9D6EC; margin-top: 4px; white-space: nowrap\">{{g.sub}}</div>\n        </div>\n      </sc-for>\n\n      <div style=\"position: absolute; left: 12px; top: 210px; width: 344px; height: 126px; border-radius: 14px; box-sizing: border-box; padding: 11px 16px; background: rgba(8,12,26,.78); border: 1.5px solid rgba(123,240,164,.5); backdrop-filter: blur(5px)\">\n        <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 3px; font-weight: 700; color: #7BF0A4\">YOU KEEP</div>\n        <sc-for list=\"{{keeps}}\" as=\"kp\" hint-placeholder-count=\"4\"><div style=\"font-size: 13.5px; font-weight: 800; margin-top: 6px; color: #EEF2F8; white-space: nowrap\"><span style=\"color: #7BF0A4; margin-right: 8px\">&#10003;</span>{{kp.t}}</div></sc-for>\n      </div>\n      <div style=\"position: absolute; left: 366px; top: 210px; width: 236px; height: 126px; border-radius: 14px; box-sizing: border-box; padding: 11px 16px; background: rgba(8,12,26,.78); border: 1.5px solid rgba(255,138,138,.5); backdrop-filter: blur(5px)\">\n        <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 3px; font-weight: 700; color: #FF9A8A\">{{loseTitle}}</div>\n        <sc-for list=\"{{loses}}\" as=\"ls\" hint-placeholder-count=\"2\"><div style=\"font-size: 13.5px; font-weight: 800; margin-top: 6px; color: #EEF2F8; white-space: nowrap\">{{ls.t}}</div></sc-for>\n        <div style=\"font-size: 11px; font-weight: 700; margin-top: 8px; color: #A9BBDB; line-height: 1.3\">{{loseNote}}</div>\n      </div>\n\n      <!-- the one thing it takes -->\n      <div style=\"position: absolute; left: 12px; top: 350px; width: 590px; height: 66px; border-radius: 14px; box-sizing: border-box; background: rgba(8,12,26,.78); backdrop-filter: blur(5px); border: 1.5px solid; {{reqBox}}\">\n        <div style=\"position: absolute; left: 16px; top: 10px; font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; color: #A9BBDB\">{{reqSmall}}</div>\n        <div style=\"position: absolute; left: 16px; top: 25px; font-family: 'Luckiest Guy', cursive; font-size: 21px; line-height: 1; letter-spacing: 1px; white-space: nowrap; {{reqNameStyle}}\">{{reqName}}</div>\n        <div style=\"position: absolute; right: 16px; top: 16px; font-family: 'Roboto Mono', monospace; font-size: 17px; font-weight: 700; {{reqNameStyle}}\">{{reqCount}}</div>\n        <div style=\"position: absolute; left: 16px; top: 51px; width: 558px; height: 6px; border-radius: 3px; background: rgba(160,185,230,.2)\"><div style=\"height: 6px; border-radius: 3px; {{reqBar}}\"></div></div>\n      </div>\n\n      <!-- hold it down: the hold is the \"are you sure\" -->\n      <button id=\"hold\" aria-label=\"Hold to rebirth\" onClick=\"{{holdTap}}\" style=\"position: absolute; left: 12px; top: 430px; width: 590px; height: 84px; border-radius: 20px; overflow: hidden; font-family: 'Luckiest Guy', cursive; font-size: 34px; line-height: 1; letter-spacing: 2px; touch-action: none; {{holdStyle}}\">\n        <div style=\"position: absolute; left: 0; top: 0; height: 100%; pointer-events: none; {{holdFill}}\"></div>\n        <div style=\"position: relative; pointer-events: none\">{{holdText}}</div>\n        <div style=\"position: relative; pointer-events: none; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2.5px; font-weight: 700; margin-top: 7px\">{{holdSub}}</div>\n      </button>\n      <div style=\"position: absolute; left: 12px; top: 526px; width: 590px; text-align: center; font-size: 12.5px; font-weight: 800; color: #C9D6EC; text-shadow: 0 1px 6px #05060E, 0 0 3px #05060E\">{{hint}}</div>\n    </div>\n  </sc-if>\n\n  <!-- POINTS SHOP -->\n  <sc-if value=\"{{showShop}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 648px; top: 58px; width: 614px; height: 580px; {{uiStyle}}\">\n      <div style=\"position: absolute; left: 12px; top: 0; font-family: 'Luckiest Guy', cursive; font-size: 40px; line-height: 1; letter-spacing: 2px; color: #FFE7A0; -webkit-text-stroke: 5px #1A0F04; paint-order: stroke fill; white-space: nowrap\">{{pointsText}}</div>\n      <div style=\"position: absolute; left: 14px; top: 46px; font-size: 12px; font-weight: 800; color: #C9D6EC; text-shadow: 0 1px 6px #05060E\">{{pointsSub}}</div>\n      <div style=\"position: absolute; left: 12px; top: 74px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 3px; font-weight: 700; color: #FFE7A0; text-shadow: 0 1px 6px #05060E\">ONCE</div>\n      <div style=\"position: absolute; left: 12px; top: 314px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 3px; font-weight: 700; color: #FFE7A0; text-shadow: 0 1px 6px #05060E\">AGAIN AND AGAIN, UP TO 20 TIMES</div>\n      <sc-for list=\"{{cards}}\" as=\"c\" hint-placeholder-count=\"17\">\n        <button class=\"buy\" aria-label=\"Buy with points\" onClick=\"{{c.tap}}\" style=\"position: absolute; width: 192px; height: 66px; border-radius: 12px; box-sizing: border-box; text-align: left; padding: 0; backdrop-filter: blur(5px); {{c.style}}\">\n          <div style=\"position: absolute; left: 11px; top: 8px; font-family: 'Luckiest Guy', cursive; font-size: 14.5px; line-height: 1; letter-spacing: .5px; white-space: nowrap; color: #fff\">{{c.name}}</div>\n          <div style=\"position: absolute; left: 11px; top: 27px; font-size: 11px; font-weight: 800; white-space: nowrap; color: #C9D6EC\">{{c.effect}}</div>\n          <div style=\"position: absolute; left: 11px; top: 45px; font-family: 'Roboto Mono', monospace; font-size: 11.5px; font-weight: 700; white-space: nowrap; {{c.costStyle}}\">{{c.cost}}</div>\n          <div style=\"position: absolute; right: 10px; top: 45px; font-family: 'Roboto Mono', monospace; font-size: 10.5px; font-weight: 700; color: #A9BBDB\">{{c.count}}</div>\n        </button>\n      </sc-for>\n    </div>\n  </sc-if>\n\n  <!-- the moment itself: the name of the rebirth, then what it gave -->\n  <div style=\"position: absolute; left: 560px; top: 150px; width: 700px; text-align: center; pointer-events: none; {{seqStyle}}\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 12px; letter-spacing: 8px; font-weight: 700; color: #FFE7A0; text-shadow: 0 2px 10px #05060E; {{seqSmallStyle}}\">{{seqSmall}}</div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 110px; line-height: 1; letter-spacing: 4px; margin-top: 10px; color: #FFF3C4; -webkit-text-stroke: 8px #2A1406; paint-order: stroke fill; text-shadow: 0 0 40px rgba(255,170,40,.9); white-space: nowrap; {{seqBigStyle}}\">{{seqBig}}</div>\n    <sc-for list=\"{{stamps}}\" as=\"st\" hint-placeholder-count=\"3\">\n      <div style=\"display: inline-block; width: 200px; margin: 26px 8px 0; padding: 12px 0 13px; border-radius: 16px; background: rgba(10,8,4,.82); border: 2px solid #FFC440; box-shadow: 0 0 22px rgba(255,180,40,.55); {{st.style}}\">\n        <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2.5px; font-weight: 700; color: #A9BBDB\">{{st.label}}</div>\n        <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 44px; line-height: 1; letter-spacing: 1px; color: #FFE7A0; margin-top: 5px; white-space: nowrap\">{{st.big}}</div>\n        <div style=\"font-size: 11.5px; font-weight: 800; color: #C9D6EC; margin-top: 3px; white-space: nowrap\">{{st.sub}}</div>\n      </div>\n    </sc-for>\n  </div>\n\n  <!-- demo control: this is for the board only, the game has no such button -->\n  <div style=\"position: absolute; left: 22px; top: 606px; display: flex; align-items: center; gap: 8px; {{uiStyle}}\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; color: #8FA0C2; text-shadow: 0 1px 6px #05060E\">DEMO</div>\n    <button class=\"soft\" aria-label=\"Demo: meet the requirement\" onClick=\"{{demoGate}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px dashed rgba(160,185,230,.5); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">{{demoGateText}}</button>\n  </div>\n</div>", "props": {"sound": true}, make: function () { return (class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {"phoenix": "assets/ff52b87586065b5b550ef14a2e813c48.jpg", "sfx": {"ui_tap": "assets/s_tap.wav", "roll_start": "assets/baf9b9db33f2ca6cec6f0d68632b568c.webm", "ring_lock": "assets/19c0841721af5a66946ddfa4a68c110a.webm", "hum": "assets/056e52f72cf1fe20faf1d516ed577901.webm", "reveal_low": "assets/14705d687f15988be0969ec1569402db.webm", "ding": "assets/s_plink.wav", "reveal_rare": "assets/f9ae34ff0b201cb7f09998491b7d7579.webm", "reveal_epic": "assets/288e281cdb64355c546a5e8f139d47ce.webm", "reveal_legend": "assets/fd1c7003b07ea1b4bf6ffbe25e432974.webm", "reveal_mythic": "assets/82a17d9ea473e30f67d25e691c9968d8.webm", "heartbeat": "assets/e5694d457665304990e481f90dc13419.webm", "cut": "assets/109d65033d55efddd508afac789c53b5.webm", "morph": "assets/a92f05cc1f5cd299fd8910bf92b2b3bc.webm", "ignite": "assets/40a4bd79c1891753441012c654666497.webm", "drum": "assets/ef3de6587636a210467fc978b1b9c66b.webm", "hit": "assets/a815fcae6123424c7a4be92853f7abfd.webm", "glory": "assets/32776c6c6b6c96808744ca93243b4e25.webm", "el_bomb": "assets/c9983841b68bd73b4f2d660db26509fe.webm", "el_flower": "assets/15a57d470a8b0e69b533e8eef711defe.webm", "el_ice": "assets/b733e8bc225f786d3bad4c983803b966.webm", "el_fire": "assets/55af862b49462bb37e90f60ec98629e5.webm", "el_dark": "assets/4c0eb281f1afc523893f70f754f0f9f2.webm", "el_bolt": "assets/6d3ba0d840c3e9830a9fd12e88a05c9f.webm", "stash": "assets/6b106dad710eb77f584c082080c92661.webm", "eat": "assets/c0c31991eb671834379c2f21d3e1515c.webm", "power": "assets/48ba821a1f19502f5afad0b64625741a.webm", "letgo": "assets/415caa1e26ae302b8d9c88b70d0476b5.webm", "unlock": "assets/fbdfac9df0440b0785bf552aebe831ce.webm", "coins": "assets/s_pour.mp3", "luck_on": "assets/3b9cacf1e61941fa3be21c5dca1f574f.webm", "slam": "assets/051db2db4dbd300d92311e7986107b51.webm", "horn": "assets/4ddce63459683a1c630ee3cf141c4494.webm", "fanfare": "assets/aa56bee6cee687bb2303c230f8602f69.webm", "plop": "assets/c2ced6a455e55b03c671ca1d59e2a27d.webm", "splash": "assets/331db5bfe2e0a67d085fd2e92a500f5c.webm", "reel": "assets/0212d80df011e89ea62dbd9abda3ea00.webm", "cast": "assets/4c3060098281ce6c85df9f101e3668f5.webm"}};
    // the owner's decided rebirth (Shared/Economy.lua, rebirth = {...}); the page reads only these
    this.K = { mult: 1.3, prestige: 3, paradiseMult: 1.15, pointsPerNewStage: 4, rollsPerKind: 5, kinds: 4, gates: [37, 49, 68], paradiseBounty: 50e6, hold: 1.5 };
    this.GATE = [['The Sand Warlord', 'Desert Kingdom'], ['The Leopard Assassin', 'Shipwright City'], ['The Magma Admiral', 'Great Prison']];      // the arc boss on each gate stage (stand-in names from the story table)
    // the points shop (docs/game/07, 7.8): name, what it does, cost. Left out: the three perks the server never reads, and Keep T1 Upgrades (the decided rebirth keeps every upgrade)
    this.ONCE = [['Gem Pack', '+150 gems', 50], ["Veteran's Instinct", 'Start fights Focused, 1 turn', 75], ['Lucky Fisher', '+3 fish luck', 75], ['Bounty Hunter', '+15% Bounty', 100], ['Fish Auto-Cast', '1 s faster casting', 100], ['Reroll Fortune', '+1 of every roll per rebirth', 250], ['Haki Prodigy', '+25% Haki XP', 300], ['Auto-Upgrade', 'Buys upgrades for you', 400]];
    this.MANY = [['Eternal Strength', '+5% damage', 10, 15], ['Eternal Vitality', '+5% HP', 15, 15], ['Beli Mastery', '+5% Beli', 15, 10], ['XP Mastery', '+5% XP', 15, 10], ['Critical Eye', '+1% crit', 20, 15], ['Dodge Mastery', '+1% dodge', 20, 15], ['Anti-Dodge Mastery', '+2 anti-dodge', 20, 15], ['Speed Demon', '+3 speed', 15, 10], ['Defense Wall', '+2% defense', 20, 15]];
    this.EYE = [336, 606]; this.CHEST = [372, 330];      // the eye of the whirlpool and the phoenix's chest, in board pixels
    this.n = 0; this.nw = false; this.stageNow = 36; this.lastGate = 0; this.bountyOk = false; this.points = 0; this.got = {}; this.tab = 'rebirth';
    this.fire = 0; this.ph = 0; this.hold = 0; this.holding = false; this.autoHold = false; this.stage = 'idle'; this.seqAt = -1; this.ui = 1; this.wasReady = false; this.beatAt = 0; this.pulse = -9999; this.haveAt = -9999;
    this.won = null; this.gp = []; this.fxs = []; this.tip = null; this.clock = 0; this.lastReal = 0; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = []; this.shake = 0; this.seed = 9091; this.emit = 0;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, i) { return { label: label, isHome: i === 0, isFight: i === 1, isJobs: i === 2, isRolls: i === 3, isTrain: i === 4, isMore: i === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (i === 5 ? '#FFC440' : '#A8B8D2') }; });
    this.onTabA = function (e) { self.grab(e); self.tab = 'rebirth'; self.snd('ui_tap', 0.35); };
    this.onTabB = function (e) { self.grab(e); self.tab = 'shop'; self.snd('ui_tap', 0.35); };
    this.onGate = function (e) { self.grab(e); if (self.stage !== 'idle') return; if (self.n < self.K.prestige) self.stageNow = self.K.gates[self.n]; else self.bountyOk = true; self.snd('ui_tap', 0.35); };
    // a short press only explains; a press from the keyboard (no pointer to hold) starts and stops a hold of its own
    this.onHoldTap = function (e) { self.grab(e); if (self.stage !== 'idle') return; if (!self.isReady()) { self.snd('ui_tap', 0.45, 0.6); self.say(self.missing()); return; } if (e && e.detail === 0) self.autoHold = !self.autoHold; else if (self.hold < 0.5) self.say('Hold the button down.'); };
    this.onBuy = this.ONCE.concat(this.MANY).map(function (it, i) { return function (e) { self.grab(e); self.buy(i); }; });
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
    // the hold: down on the button starts it, up anywhere ends it
    var host = cv.getRootNode ? cv.getRootNode() : null, up = function () { self.holding = false; };
    if (host && host.addEventListener) { host.addEventListener('pointerdown', function (ev) { var t = ev.target; if (t && t.closest && t.closest('#hold')) { self.auInit(); self.holding = true; } }); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up); }
    if (typeof window !== 'undefined' && window.addEventListener) { window.addEventListener('pointerup', up); window.addEventListener('blur', up); }
  }
    // =====================================================================================================
  // THE MAELSTROM STAGE (methods of the board's Component class; build.py pastes this file into it)
  // One painting, made to live: the water of the whirlpool turns (two samples of the picture rotated along the pool's
  // ellipse and cross-faded, so it flows without winding up), the fire flickers and shimmers, and the phoenix can be
  // asleep (ashen), awake, or erupting (uFire 0 / 1 / 2). uTwist wrings the whole picture into the eye for the pull.
  // In Roblox: the painting as an image, the turning water as a second image of the pool rotating under a mask,
  // the fire as particle emitters and a flipbook, the pull as a camera/UIScale tween with a swirl flipbook over it.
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
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim,uT,uFire,uPh,uTwist;uniform vec2 uEye;varying vec2 vUv;vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}' +
      'void main(){vec2 E=vec2(250.,95.),p=vec2(vUv.x,1.-vUv.y)*vec2(1280.,720.),q=p-uEye;q=rot(q,uTwist*pow(max(0.,1.-length(q)/760.),2.));p=uEye+q;vec2 d=q/E;' +
      'float w=(1.-smoothstep(.12,1.,length(d)))*smoothstep(18.,60.,length(p-vec2(455.,598.)));float a=fract(uPh),b=fract(uPh+.5);' +
      'vec3 c=mix(texture2D(uTex,(uEye+rot(d,(a-.5)*1.7*w)*E)/vec2(1280.,720.)).rgb,texture2D(uTex,(uEye+rot(d,(b-.5)*1.7*w)*E)/vec2(1280.,720.)).rgb,abs(a-.5)*2.);' +
      'float warm=smoothstep(.10,.50,c.r-c.b);vec3 h=texture2D(uTex,(p+vec2(sin(p.y*.085-uT*5.+sin(p.x*.05)*2.)*3.2*warm,0.))/vec2(1280.,720.)).rgb;c=mix(c,h,warm*(1.-w)*.8);' +
      'float fl=.88+.12*sin(uT*9.+p.y*.03)*sin(uT*5.3+p.x*.02),lum=dot(c,vec3(.3,.5,.2));vec3 cold=mix(vec3(lum)*vec3(.50,.58,.82),c,.22)*.50;' +
      'vec3 fire=uFire<1.?mix(cold,c*fl,uFire):c*fl*(1.+(uFire-1.)*.75);c=mix(c,fire,warm);c*=1.-.62*smoothstep(.38,.85,lum)*(1.-min(uFire,1.))*smoothstep(700.,420.,p.x);gl_FragColor=vec4(c*uDim,1.);}');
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
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = this.A.phoenix; }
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
    u = use(this.pImg); tex(u.uTex, 0, this.tBg); gl.uniform1f(u.uDim, S.dim); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uFire, S.fire); gl.uniform1f(u.uPh, S.ph); gl.uniform1f(u.uTwist, S.twist); gl.uniform2f(u.uEye, S.eye[0], S.eye[1]); quad(this.pImg);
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

  x(v) { return 'x' + v.toFixed(2); }
  power(n, nw) { return Math.pow(this.K.mult, Math.min(n, this.K.prestige)) * (nw ? this.K.paradiseMult : 1); }
  isReady() { return this.nw ? false : this.n < this.K.prestige ? this.stageNow >= this.K.gates[this.n] : this.bountyOk; }
  missing() { if (this.nw) return 'The New World is open. Nothing more to do here.'; if (this.n >= this.K.prestige) return 'Reach 50M Bounty first.'; var g = this.K.gates[this.n] - this.stageNow; return 'Beat ' + this.GATE[this.n][0] + ' first: ' + g + (g === 1 ? ' stage to go.' : ' stages to go.'); }
  pointsNext() { return this.n < this.K.prestige ? (this.K.gates[this.n] - this.lastGate) * this.K.pointsPerNewStage : 0; }
  say(text) { this.tip = { text: text, until: this.clock + 3600 }; this.forceUpdate(); }
  costOf(i) { var o = this.ONCE.length; return i < o ? this.ONCE[i][2] : this.MANY[i - o][2] + this.MANY[i - o][3] * (this.got[i] || 0); }
  buy(i) {
    var o = this.ONCE.length, have = this.got[i] || 0, max = i < o ? 1 : 20, cost = this.costOf(i);
    if (have >= max) { this.snd('ui_tap', 0.4, 0.6); return; }
    if (this.points < cost) { this.snd('ui_tap', 0.45, 0.6); this.say('That costs ' + cost + ' points. You have ' + this.points + '.'); return; }
    this.points -= cost; this.got[i] = have + 1; this.pulse = this.clock; this.snd('stash', 0.5); this.snd('ding', 0.35, 1 + 0.03 * have, 0.12);
  }
  commit() {   // the hold is full: no way back from here
    this.stage = 'pull'; this.seqAt = this.clock; this.hold = 1; this.holding = false; this.autoHold = false; this.tab = 'rebirth';
    this.loop('hum', 0.0001, 1, 0.5); this.loop('music', 0.0001, 1, 0.7); this.musicBackAt = this.clock + 9500;
    this.snd('morph', 0.6); this.snd('roll_start', 0.5, 0.7); this.snd('heartbeat', 0.7, 0.7, 1.9);
  }
  erupt() {   // the rules happen here
    var K = this.K, i, a, v;
    if (this.n < K.prestige) { var pts = this.pointsNext(); this.won = { small: 'STRONGER FOR GOOD', big: 'REBIRTH ' + (this.n + 1), stamps: [['ALL POWER', this.x(this.power(this.n + 1)), 'was ' + this.x(this.power(this.n))], ['ROLLS', '+' + K.rollsPerKind * K.kinds, K.rollsPerKind + ' of each kind'], ['POINTS', '+' + pts, 'spend them in the shop']] };
      this.points += pts; this.lastGate = K.gates[this.n]; this.n++; this.stageNow = 0; }
    else { this.won = { small: 'NOTHING RESETS', big: 'THE NEW WORLD', stamps: [['ALL POWER', this.x(this.power(this.n, true)), 'was ' + this.x(this.power(this.n))], ['THE STORY', '+5 ARCS', 'arcs 13 to 17 are open'], ['YOU KEEP', 'ALL', 'nothing starts over']] }; this.nw = true; }
    this.stage = 'erupt'; this.fire = 2.0; this.shake = 18; this.haveAt = this.clock + 900;
    for (i = 0; i < 260; i++) { a = this.rand() * 6.283; v = 120 + this.rand() * 620; this.gp.push({ x: this.CHEST[0] + (this.rand() - 0.5) * 120, y: this.CHEST[1] + (this.rand() - 0.5) * 200, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 160, s: 4 + this.rand() * 9, c: [1, 0.55 + this.rand() * 0.4, 0.15 + this.rand() * 0.2], a: 1, l: 0, m: 0.8 + this.rand() * 1.6 }); }
    this.fxs.push({ x: this.CHEST[0], y: this.CHEST[1], s: 1500, kind: 1, col: [1, 0.8, 0.4], at: this.clock, life: 900 }, { x: this.CHEST[0], y: this.CHEST[1], s: 900, kind: 0, col: [1, 0.7, 0.3], at: this.clock, life: 1400 }, { x: this.CHEST[0], y: this.CHEST[1] - 90, s: 700, kind: 3, col: [1, 0.9, 0.6], at: this.clock, life: 1100 });
    this.snd('slam', 0.9); this.snd('el_fire', 0.7); this.snd('ignite', 0.6, 0.8); this.snd('horn', 0.5, 1, 0.1); this.snd('fanfare', 0.7, 1, 0.3);
    this.snd('power', 0.5, 1, 0.8); this.snd('ding', 0.45, 1.0, 1.25); this.snd('ding', 0.45, 1.12, 1.7); this.snd('glory', 0.5, 1, 2.1);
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
    var c = this.clock, K = this.K, rdy = this.isReady(), i, s = this.seqAt >= 0 ? (c - this.seqAt) / 1000 : -1;
    this.shake *= Math.pow(0.03, dt);
    if (this.stage === 'idle') {
      if (rdy && !this.wasReady) { this.snd('ignite', 0.6); this.snd('power', 0.4, 1, 0.25); this.fxs.push({ x: this.CHEST[0], y: this.CHEST[1], s: 800, kind: 1, col: [1, 0.75, 0.35], at: c, life: 800 }); this.shake = 6; }      // the phoenix wakes
      var on = (this.holding || this.autoHold) && rdy, was = this.hold;
      this.hold = Math.max(0, Math.min(1, this.hold + (on ? dt / K.hold : -dt * 2.4)));
      if (on && was === 0) this.loop('hum', 0.3, 0.8, 0.2);
      if (on) { this.loop('hum', 0.3 + 0.4 * this.hold, 0.8 + 0.9 * this.hold, 0.1); if (c >= this.beatAt) { this.beatAt = c + 430 - 200 * this.hold; this.snd('heartbeat', 0.45 + 0.4 * this.hold, 1 + 0.5 * this.hold); } this.shake = Math.max(this.shake, 7 * this.hold); }
      else if (was > 0 && this.hold === 0) this.loop('hum', 0.0001, 1, 0.3);
      if (this.hold >= 1) this.commit();
      this.fire += ((rdy ? 1 + 0.35 * this.hold : this.n < this.K.prestige ? 0.66 * Math.pow(Math.min(1, this.stageNow / this.K.gates[this.n]), 2) : 0.3) - this.fire) * Math.min(1, dt * (rdy ? 2.2 : 0.5));
      this.ui += (1 - this.ui) * Math.min(1, dt * 4);
    } else {
      this.ui += (0 - this.ui) * Math.min(1, dt * 7);
      if (this.stage === 'pull') { this.fire += (0.5 - this.fire) * Math.min(1, dt * 2); if (s >= 2.5) this.erupt(); }
      else { this.fire += (1.12 - this.fire) * Math.min(1, dt * 1.6); if (s >= 8.2) { this.stage = 'idle'; this.seqAt = -1; this.won = null; this.hold = 0; } }
    }
    this.wasReady = rdy;
    this.ph += dt * (0.07 + 0.16 * Math.min(1, this.fire) + 1.3 * this.hold * (this.stage === 'idle' ? 1 : 0) + (this.stage === 'pull' ? 2.6 : 0));
    // embers: grey motes while it sleeps, sparks off the fire when awake, and a ring of them pulled into the eye while you hold
    var lit = Math.min(1.5, this.fire), dark = this.stage === 'pull' && s > 1.5;
    this.emit += dt * (dark ? 0 : 5 + 46 * lit);
    while (this.emit >= 1) { this.emit -= 1; var hot = this.rand() < lit; this.gp.push({ x: this.EYE[0] + (this.rand() - 0.5) * 300, y: 250 + this.rand() * 350, vx: (this.rand() - 0.5) * 34, vy: -(30 + this.rand() * 100) * (hot ? 1 : 0.4), g: -18, s: hot ? 3 + this.rand() * 5 : 2 + this.rand() * 2, c: hot ? [1, 0.5 + this.rand() * 0.35, 0.14] : [0.45, 0.55, 0.8], a: 1, l: 0, m: 1.4 + this.rand() * 1.8 }); }
    if (this.hold > 0 && this.stage === 'idle') for (i = 0; i < 3; i++) { var a = this.rand() * 6.283, life = 0.45 + this.rand() * 0.3, px = this.EYE[0] + Math.cos(a) * 330, py = this.EYE[1] + Math.sin(a) * 125; this.gp.push({ x: px, y: py, vx: (this.EYE[0] - px) / life, vy: (this.EYE[1] - py) / life, g: 0, s: 3 + this.rand() * 4, c: [1, 0.8, 0.45], a: 1, l: 0, m: life }); }
    var out = []; for (i = 0; i < this.gp.length; i++) { var q = this.gp[i]; q.l += dt; if (q.l >= q.m) continue; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; out.push(q); } this.gp = out;
    this.fxs = this.fxs.filter(function (f) { return c - f.at < f.life; });
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  state3d() {
    var c = this.clock, t = c / 1000, cl = function (v) { return Math.max(0, Math.min(1, v)); }, sm = function (v) { v = cl(v); return v * v * (3 - 2 * v); }, E = this.EYE, s = this.seqAt >= 0 ? (c - this.seqAt) / 1000 : -1, i;
    var S = { dim: 1, t: t, fire: this.fire, ph: this.ph, twist: 0, eye: E, fx: [], zoom: 1 + 0.07 * this.hold, focus: E, shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake], flash: 0, flashCol: [1, 0.86, 0.55], vig: 0.3 + 0.25 * this.hold, shock: [0, 0, 9, 0], bloom: 0.22 + 0.22 * Math.min(1.4, this.fire) + 0.25 * this.hold };
    S.fx.push({ x: E[0], y: E[1], s: 300 + 160 * this.hold, kind: 0, col: [1, 0.6, 0.2], a: (0.10 + 0.5 * this.hold) * cl(this.fire) });
    if (this.stage === 'pull') {   // wrung into the eye, then dark, with one small light left
      var k = sm(s / 1.7); S.twist = 6.5 * k * k; S.zoom = 1.07 + 0.95 * k; S.dim = 1 - 0.985 * sm((s - 0.5) / 1.2); S.vig = 0.55 + 0.4 * k;
      if (s > 1.7) { S.dim = 0.012; S.twist = 0; S.zoom = 1.25; S.bloom = 1.2; S.fx.push({ x: E[0], y: E[1] - 20, s: 60 + 40 * Math.sin((s - 1.7) * 9), kind: 0, col: [1, 0.75, 0.4], a: 0.5 + 9 * Math.max(0, s - 2.25) }); }
    } else if (this.stage === 'erupt') {
      var e = s - 2.5; S.flash = Math.pow(cl(1 - e / 0.7), 2); S.zoom = 1.0 + 0.12 * Math.pow(cl(1 - e / 1.4), 2); S.focus = this.CHEST; S.bloom = 0.42 + 0.5 * cl(1 - e / 1.6); S.vig = 0.25;
      S.shock = [this.CHEST[0], this.CHEST[1], e < 1 ? e * 0.9 : 9, e < 1 ? 1 - e : 0];
    }
    for (i = 0; i < this.fxs.length; i++) { var f = this.fxs[i], fk = (c - f.at) / f.life; if (fk < 0) continue; S.fx.push({ x: f.x, y: f.y, s: f.s * (f.kind === 0 ? 0.6 + 0.6 * fk : 1), kind: f.kind, col: f.col, a: (1 - fk) * 0.85, k: fk * 0.95, rot: t * 0.3 }); }
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, K = this.K, n = this.n, none = 'display:none', cl = function (v) { return Math.max(0, Math.min(1, v)); };
    var rdy = this.isReady(), last = n >= K.prestige, done = this.nw, s = this.seqAt >= 0 ? (c - this.seqAt) / 1000 : -1, ui = this.ui, H = this.hold, o = this.ONCE.length;
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406;box-shadow:0 7px 0 #7A4A08,0 0 ' + (22 + 10 * Math.sin(t * 4) + 40 * H).toFixed(0) + 'px rgba(255,180,40,.75)';
    var cur = this.power(n, this.nw), nxt = last ? this.power(n, true) : this.power(n + 1), gate = last ? 0 : K.gates[n], togo = gate - this.stageNow;
    var gets = done ? [['ALL POWER', this.x(cur), 'yours for good'], ['THE STORY', 'OPEN', 'arcs 13 to 17'], ['REBIRTHS', '3 OF 3', 'all done']]
      : last ? [['ALL POWER', 'x' + K.paradiseMult.toFixed(2), this.x(cur) + ' to ' + this.x(nxt) + ', forever'], ['THE STORY', '+5 ARCS', 'arcs 13 to 17 open'], ['STARTS OVER', 'NOTHING', 'you keep it all']]
      : [['ALL POWER', 'x' + K.mult.toFixed(2), this.x(cur) + ' to ' + this.x(nxt) + ', forever'], ['ROLLS', '+' + K.rollsPerKind * K.kinds, K.rollsPerKind + ' of each kind'], ['POINTS', '+' + this.pointsNext(), 'for the points shop']];
    var track = [0, 1, 2, 3].map(function (i) { var isDone = i < n || (i === 3 && done), isCur = !isDone && i === Math.min(n, 3), x = 340 + i * 75 - (i === 3 ? 0 : 0);
      return { text: i === 3 ? '★' : String(i + 1), style: 'left:' + x + 'px;' + (isDone ? 'background:linear-gradient(180deg,#FFE27A,#D98A10);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 0 14px rgba(255,180,40,.7)' : isCur ? 'background:rgba(40,26,4,.95);color:#FFE7A0;border:2.5px solid #FFC440;box-shadow:0 0 ' + (10 + 6 * Math.sin(t * 4)).toFixed(0) + 'px rgba(255,196,64,.8)' : 'background:rgba(8,12,26,.9);color:#6F7FA0;border:2px solid rgba(160,185,230,.35)') }; });
    var cards = this.ONCE.concat(this.MANY).map(function (it, i) { var many = i >= o, have = self.got[i] || 0, max = many ? 20 : 1, full = have >= max, cost = self.costOf(i), can = !full && self.points >= cost, col = many ? i - o : i;
      return { name: it[0], effect: it[1], cost: full ? (many ? 'MAXED' : 'OWNED') : cost + ' points', count: many ? have + ' / 20' : '', tap: self.onBuy[i],
        costStyle: 'color:' + (full ? '#7BF0A4' : can ? '#FFE7A0' : '#8FA0C2'), style: 'left:' + (12 + (col % 3) * 200) + 'px;top:' + ((many ? 332 : 92) + Math.floor(col / 3) * 73) + 'px;background:rgba(8,12,26,' + (can ? '.86' : '.72') + ');border:1.5px solid ' + (full ? 'rgba(123,240,164,.7)' : can ? 'rgba(255,196,64,.8)' : 'rgba(160,185,230,.25)') + (can ? ';box-shadow:0 0 10px rgba(255,180,40,.3)' : '') }; });
    var W = this.won, e = s - 2.5, stamps = [];
    if (W && this.stage === 'erupt') stamps = W.stamps.map(function (st, i) { var k = (e - 0.8 - i * 0.45) / 0.3; return { label: st[0], big: st[1], sub: st[2], style: k <= 0 ? 'opacity:0' : 'opacity:' + cl(k * 2).toFixed(2) + ';transform:scale(' + (1 + 0.9 * Math.pow(1 - cl(k), 2)).toFixed(3) + ')' }; });
    var slam = cl(e / 0.28), fade = this.stage === 'erupt' ? cl((8.2 - s) / 0.6) : 0, hp = cl(1 - Math.abs(c - this.haveAt - 200) / 400), pp = cl(1 - (c - this.pulse) / 300);
    return {
      tabs: this.tabs, bgStyle: 'background-image:url(' + this.A.phoenix + ')', uiStyle: 'opacity:' + ui.toFixed(2) + (ui < 0.5 ? ';pointer-events:none' : ''),
      haveTitle: done ? 'THE NEW WORLD IS OPEN' : 'YOUR REBIRTHS', haveText: n + '  ·  POWER ' + this.x(cur), haveStyle: 'transform:scale(' + (1 + 0.2 * hp).toFixed(3) + ')',
      tabRebirth: this.onTabA, tabShop: this.onTabB, shopTabText: 'POINTS SHOP  ·  ' + this.points,
      tabAStyle: this.tab === 'rebirth' ? 'background:rgba(40,26,4,.95);color:#FFE7A0;border:2px solid #FFC440' : 'background:rgba(8,12,26,.8);color:#A9BBDB;border:1.5px solid rgba(160,185,230,.4)',
      tabBStyle: (this.tab === 'shop' ? 'background:rgba(40,26,4,.95);color:#FFE7A0;border:2px solid #FFC440' : 'background:rgba(8,12,26,.8);color:#A9BBDB;border:1.5px solid rgba(160,185,230,.4)') + ';transform:scale(' + (1 + 0.1 * hp).toFixed(3) + ')',
      showMain: this.tab === 'rebirth', showShop: this.tab === 'shop',
      title: done ? 'NEW WORLD' : last ? 'THE NEW WORLD' : 'REBIRTH ' + (n + 1), titleStyle: 'color:' + (rdy ? '#FFE7A0' : '#E6ECF8') + (rdy ? ';text-shadow:0 0 26px rgba(255,170,40,.8)' : ''),
      track: track, trackText: done ? 'ALL DONE' : last ? 'THE LAST ONE: NOTHING RESETS' : (K.prestige - n) + (K.prestige - n === 1 ? ' REBIRTH' : ' REBIRTHS') + ' TO THE NEW WORLD',
      gets: gets.map(function (g, i) { return { label: g[0], big: g[1], sub: g[2], style: 'left:' + (12 + i * 200) + 'px' }; }),
      keeps: ['Training and Haki levels', 'Every upgrade', 'Fruit, style, weapon, bloodline', 'Gear, crew, rolls, gems, points'].map(function (x) { return { t: x }; }),
      loseTitle: last ? 'STARTS OVER' : 'STARTS OVER', loses: (last ? ['Nothing'] : ['Beli', 'The story']).map(function (x) { return { t: x }; }), loseNote: last ? 'This one only gives.' : 'Stages you outpower are skipped.',
      reqSmall: done ? 'DONE' : last ? 'IT TAKES' : 'IT TAKES  ·  ' + this.GATE[n][1].toUpperCase() + ', STAGE ' + gate, reqName: done ? 'THE NEW WORLD IS OPEN' : last ? 'A BOUNTY OF 50M' : 'BEAT ' + this.GATE[n][0].toUpperCase(),
      reqCount: done ? '' : last ? (rdy ? 'DONE' : 'NOT YET') : rdy ? 'DONE' : this.stageNow + ' / ' + gate, reqNameStyle: 'color:' + (rdy || done ? '#7BF0A4' : '#EEF2F8'),
      reqBox: 'border-color:' + (rdy || done ? 'rgba(123,240,164,.7)' : 'rgba(160,185,230,.35)'), reqBar: 'width:' + (done || rdy ? 100 : last ? 0 : Math.round(100 * this.stageNow / gate)) + '%;background:' + (rdy || done ? '#7BF0A4' : '#FFC440'),
      holdTap: this.onHoldTap, holdText: done ? 'ALL DONE' : rdy ? (H > 0.02 ? 'KEEP HOLDING' : last ? 'HOLD TO SAIL' : 'HOLD TO REBIRTH') : last ? 'NOT YET' : togo + (togo === 1 ? ' STAGE TO GO' : ' STAGES TO GO'),
      holdSub: done ? 'THE NEW WORLD IS OPEN' : rdy ? (H > 0.02 ? 'LET GO TO STOP' : 'NO WAY BACK ONCE IT IS FULL') : last ? 'REACH 50M BOUNTY' : 'BEAT ' + this.GATE[n][0].toUpperCase(),
      holdStyle: rdy ? gold + ';transform:scale(' + (1 + 0.03 * H).toFixed(3) + ')' : 'background:rgba(8,12,26,.85);color:#8FA0C2;border:2px solid rgba(160,185,230,.35)', holdFill: 'width:' + (100 * H).toFixed(1) + '%;background:linear-gradient(90deg,rgba(255,255,255,.25),rgba(255,255,255,.75))',
      hint: this.tip ? this.tip.text : rdy ? 'The phoenix is awake.' : done ? '' : 'The phoenix stirs. One more boss and it wakes.',
      pointsText: this.points + ' POINTS', pointsSub: done || last ? 'Points come from rebirths.' : 'The next rebirth gives ' + this.pointsNext() + ': 4 for every stage past your record.', cards: cards,
      seqStyle: this.stage === 'erupt' ? 'opacity:' + fade.toFixed(2) : none, seqSmall: W ? W.small : '', seqSmallStyle: 'opacity:' + cl((e - 0.3) / 0.3).toFixed(2), seqBig: W ? W.big : '', seqBigStyle: 'transform:scale(' + (1 + 1.6 * Math.pow(1 - slam, 2)).toFixed(3) + ');opacity:' + cl(slam * 3).toFixed(2), stamps: stamps,
      demoGate: this.onGate, demoGateText: done ? 'ALL DONE' : last ? 'REACH 50M BOUNTY' : 'BEAT ' + this.GATE[n][0].toUpperCase()
    };
  }
}); } };
