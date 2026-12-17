PAGES["jobs"] = {"head": "\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Luckiest+Guy&amp;family=Michroma&amp;family=Roboto+Mono:wght@500;700&amp;family=Figtree:wght@600;700;800;900&amp;display=swap\" rel=\"stylesheet\">\n<style>\nbody{margin:0;background:#000}\nbutton{font-family:inherit;cursor:pointer}\n.buy{transition:transform .14s cubic-bezier(.2,1.6,.4,1),filter .14s}.buy:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.12)}.buy:active{transform:translateY(3px) scale(.95)}\n.soft{transition:filter .14s,transform .14s}.soft:hover{filter:brightness(1.3)}.soft:active{transform:scale(.94)}\n.nv{transition:transform .22s cubic-bezier(.2,1.7,.4,1)}.nv:hover{transform:translateY(-8px) scale(1.12)}\n@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}\n</style>\n", "tpl": "\n\n<div style=\"width: 1280px; height: 720px; position: relative; overflow: hidden; background: #05070F; color: #EEF2F8; font-family: Figtree, system-ui, sans-serif; user-select: none\">\n\n  <!-- the harbour: the painting, the coins, the lantern light. All drawn live -->\n  <div style=\"position: absolute; left: -13px; top: -7px; width: 1306px; height: 734px; background-size: 100% 100%; {{bgStyle}}\"></div>      <!-- the same painting as a plain picture: seen until the live stage has started, and if it cannot start -->\n  <canvas id=\"gx\" width=\"1280\" height=\"720\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px\"></canvas>\n\n  <!-- your Beli: every coin ends up here -->\n  <div style=\"position: absolute; left: 22px; top: 12px; display: flex; align-items: center; gap: 10px; pointer-events: none\">\n    <div style=\"display: none; width: 40px; height: 40px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #FFF1B0, #FFC440 45%, #B8780E); border: 2.5px solid #5A3606; box-shadow: 0 0 16px rgba(255,196,64,.6); {{coinStyle}}\"></div>\n    <div>\n      <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 34px; line-height: 1; letter-spacing: 1px; color: #FFE7A0; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; display: none; transform-origin: 0 50%; {{walStyle}}\">{{walText}}</div>\n      <div style=\"font-family: Michroma, sans-serif; font-size: 11px; letter-spacing: 2.5px; font-weight: 700; margin-top: 8px; text-shadow: 0 1px 6px #05060E; {{rateStyle}}\">{{rateText}}</div>\n    </div>\n  </div>\n\n  <!-- the painted sign carries your job, branded into the wood -->\n  <div style=\"position: absolute; left: 141px; top: 178px; width: 186px; height: 170px; text-align: center; color: #FFE9BF; text-shadow: 0 2px 0 #1E0F04, 0 0 8px rgba(0,0,0,.55); pointer-events: none; transform-origin: 50% 40%; {{signStyle}}\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2.5px; font-weight: 700; margin-top: 0\">{{signTop}}</div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; line-height: .95; letter-spacing: 1px; margin-top: 5px; {{signNameStyle}}\">{{signName}}</div>\n    <div style=\"position: relative; width: 60px; height: 60px; margin: 7px auto 0; border-radius: 50%; box-shadow: 0 2px 0 #1E0F04; {{ringStyle}}\">\n      <div style=\"position: absolute; left: 6px; top: 6px; width: 48px; height: 48px; border-radius: 50%; background: #3A2410; box-shadow: inset 0 2px 6px rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; font-family: 'Luckiest Guy', cursive; font-size: 23px; color: #FFE9BF\">{{ringText}}</div>\n    </div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 23px; line-height: 1; margin-top: 7px\">{{signPay}}</div>\n    <div style=\"font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; margin-top: 4px\">{{signSub}}</div>\n  </div>\n\n  <!-- numbers that fly off the chest and the sign -->\n  <sc-for list=\"{{nums}}\" as=\"n\" hint-placeholder-count=\"3\"><div style=\"position: absolute; font-family: 'Luckiest Guy', cursive; line-height: 1; letter-spacing: 1px; white-space: nowrap; -webkit-text-stroke: 4px #1A0F04; paint-order: stroke fill; pointer-events: none; {{n.style}}\">{{n.text}}</div></sc-for>\n\n  <!-- the whole server's Beli Rush -->\n  <div style=\"position: absolute; left: 988px; top: 8px; width: 272px; height: 52px; border-radius: 14px; box-sizing: border-box; border: 1.5px solid; overflow: hidden; {{ruBox}}\">\n    <div style=\"position: absolute; left: 0; top: 0; height: 52px; {{ruFill}}\"></div>\n    <div style=\"position: absolute; left: 12px; top: 6px; font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; {{ruLabelStyle}}\">{{ruLabel}}</div>\n    <div style=\"position: absolute; left: 12px; top: 17px; font-family: 'Luckiest Guy', cursive; font-size: 19px; line-height: 1; white-space: nowrap; {{ruValStyle}}\">{{ruVal}}</div>\n    <div style=\"position: absolute; left: 12px; top: 38px; font-family: Michroma, sans-serif; font-size: 7px; letter-spacing: 1px; font-weight: 700; white-space: nowrap; {{ruOddsStyle}}\">{{ruOdds}}</div>\n    <button class=\"buy\" aria-label=\"Start or extend a Beli Rush for the whole server\" onClick=\"{{ruBuy}}\" style=\"position: absolute; right: 6px; top: 6px; height: 40px; padding: 0 10px; border-radius: 10px; border: 2px solid #3A2206; background: linear-gradient(180deg, #FFE27A, #FFB428 55%, #D98A10); color: #2A1406; font-family: 'Luckiest Guy', cursive; font-size: 13px; line-height: 1.05; letter-spacing: .5px; box-shadow: 0 4px 0 #7A4A08\">+15 MIN<div style=\"font-family: 'Roboto Mono', monospace; font-size: 10px; font-weight: 700\">199 R$</div></button>\n  </div>\n\n  <!-- what your job pays, in your own numbers, and every job there is -->\n  <div style=\"position: absolute; left: 812px; top: 70px; width: 448px; height: 452px; border-radius: 18px; box-sizing: border-box; background: rgba(6,10,24,.78); border: 1.5px solid rgba(255,196,64,.35); box-shadow: 0 14px 40px rgba(0,0,0,.5); backdrop-filter: blur(6px)\">\n    <div style=\"position: absolute; left: 20px; top: 14px; font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 3px; font-weight: 700; color: #A9BBDB\">{{payTitle}}</div>\n    <sc-for list=\"{{rows}}\" as=\"r\" hint-placeholder-count=\"4\">\n      <div style=\"position: absolute; left: 20px; width: 408px; height: 26px; display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; {{r.style}}\">\n        <span style=\"font-size: 12.5px; font-weight: 800; {{r.lStyle}}\">{{r.label}}</span>\n        <span style=\"font-family: 'Roboto Mono', monospace; font-size: 13px; font-weight: 700; {{r.vStyle}}\">{{r.val}}</span>\n      </div>\n    </sc-for>\n    <button class=\"soft\" aria-label=\"The 2x Beli pass\" onClick=\"{{passTap}}\" style=\"position: absolute; left: 20px; top: 92px; width: 408px; height: 26px; border-radius: 8px; padding: 0 10px; display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; font-size: 12.5px; font-weight: 800; {{passStyle}}\"><span>{{passLabel}}</span><span style=\"font-family: 'Roboto Mono', monospace; font-size: 12px; font-weight: 700\">{{passVal}}</span></button>\n    <div style=\"position: absolute; left: 20px; top: 128px; width: 408px; height: 54px; border-radius: 12px; box-sizing: border-box; background: rgba(255,196,64,.10); border: 1.5px solid rgba(255,196,64,.55); display: flex; align-items: center; justify-content: space-between; padding: 0 14px\">\n      <div><div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; color: #FFE7A0\">EVERY 10 SECONDS</div><div style=\"font-family: 'Luckiest Guy', cursive; font-size: 26px; line-height: 1.1; color: #FFE7A0; {{totStyle}}\">{{totVal}}</div></div>\n      <div style=\"text-align: right\"><div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; color: #7BF0A4\">A MINUTE</div><div style=\"font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1.2; color: #7BF0A4\">{{minVal}}</div></div>\n    </div>\n\n    <div style=\"position: absolute; left: 20px; top: 196px; font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 3px; font-weight: 700; color: #A9BBDB\">{{ladTitle}}</div>\n    <sc-for list=\"{{lads}}\" as=\"l\" hint-placeholder-count=\"17\">\n      <button class=\"soft\" aria-label=\"Look at this job\" onClick=\"{{l.tap}}\" style=\"position: absolute; width: 36px; height: 36px; border-radius: 50%; box-sizing: border-box; padding: 0; font-family: 'Luckiest Guy', cursive; font-size: 14px; {{l.style}}\">{{l.text}}</button>\n    </sc-for>\n\n    <div style=\"position: absolute; left: 20px; top: 318px; width: 408px; height: 116px; border-radius: 14px; box-sizing: border-box; {{selBox}}\">\n      <div style=\"position: absolute; left: 14px; top: 11px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; {{selTagStyle}}\">{{selTag}}</div>\n      <div style=\"position: absolute; left: 14px; top: 26px; font-family: 'Luckiest Guy', cursive; font-size: 24px; line-height: 1; letter-spacing: 1px; color: #fff; white-space: nowrap\">{{selName}}</div>\n      <div style=\"position: absolute; left: 14px; top: 56px; font-family: 'Roboto Mono', monospace; font-size: 13px; font-weight: 700; color: #FFE7A0\">{{selPay}}</div>\n      <div style=\"position: absolute; left: 14px; top: 80px; width: 220px; font-size: 12px; font-weight: 800; line-height: 1.25; {{selNoteStyle}}\">{{selNote}}</div>\n      <button class=\"buy\" aria-label=\"Start this job\" onClick=\"{{start}}\" style=\"position: absolute; right: 12px; top: 34px; width: 168px; height: 56px; border-radius: 15px; font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 rgba(0,0,0,.45); {{startStyle}}\">{{startText}}<div style=\"font-family: Michroma, sans-serif; font-size: 7px; letter-spacing: 1.5px; font-weight: 700; margin-top: 5px\">{{startSub}}</div></button>\n    </div>\n  </div>\n\n  <!-- the hold: what waits for you when you come back -->\n  <div style=\"position: absolute; left: 812px; top: 532px; width: 448px; height: 106px; border-radius: 18px; box-sizing: border-box; border: 1.5px solid; backdrop-filter: blur(6px); {{holdBox}}\">\n    <div style=\"position: absolute; left: 20px; top: 12px; font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 3px; font-weight: 700; {{holdTitleStyle}}\">{{holdTitle}}</div>\n    <div style=\"position: absolute; left: 20px; top: 30px; font-family: 'Luckiest Guy', cursive; font-size: 26px; line-height: 1; letter-spacing: 1px; white-space: nowrap; {{holdValStyle}}\">{{holdVal}}</div>\n    <div style=\"position: absolute; left: 20px; top: 62px; width: 250px; height: 9px; border-radius: 5px; background: rgba(160,185,230,.16)\"><div style=\"height: 9px; border-radius: 5px; {{holdFill}}\"></div></div>\n    <div style=\"position: absolute; left: 20px; top: 79px; font-size: 11.5px; font-weight: 800; white-space: nowrap; {{holdNoteStyle}}\">{{holdNote}}</div>\n    <sc-if value=\"{{showCollect}}\" hint-placeholder-val=\"{{ false }}\">\n      <button class=\"buy\" aria-label=\"Collect what your crew earned\" onClick=\"{{collect}}\" style=\"position: absolute; right: 12px; top: 22px; width: 150px; height: 60px; border-radius: 16px; border: 3px solid #2A1406; background: linear-gradient(180deg, #FFE27A, #FFB428 55%, #D98A10); color: #2A1406; font-family: 'Luckiest Guy', cursive; font-size: 24px; letter-spacing: 1.5px; box-shadow: 0 7px 0 #7A4A08; animation: pulse 1.2s ease-in-out infinite\">COLLECT</button>\n    </sc-if>\n    <sc-if value=\"{{showVip}}\" hint-placeholder-val=\"{{ true }}\">\n      <button class=\"soft\" aria-label=\"A bigger hold with VIP\" onClick=\"{{vipTap}}\" style=\"position: absolute; right: 12px; top: 22px; width: 150px; height: 60px; border-radius: 14px; box-sizing: border-box; background: rgba(175,90,255,.16); border: 1.5px solid rgba(175,90,255,.7); color: #E7D2FF; font-family: 'Luckiest Guy', cursive; font-size: 15px; line-height: 1.1; letter-spacing: .5px\">{{vipText}}<div style=\"font-family: 'Roboto Mono', monospace; font-size: 10.5px; font-weight: 700; margin-top: 3px; color: #fff\">{{vipSub}}</div></button>\n    </sc-if>\n  </div>\n\n  <!-- demo controls: these are for this board only, the game has no such buttons -->\n  <div style=\"position: absolute; left: 392px; top: 14px; display: flex; align-items: center; gap: 8px\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; color: #8FA0C2\">DEMO</div>\n    <button class=\"soft\" aria-label=\"Demo: beat the next boss\" onClick=\"{{demoBoss}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px dashed rgba(160,185,230,.5); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">{{demoBossText}}</button>\n    <button class=\"soft\" aria-label=\"Demo: come back after three hours\" onClick=\"{{demoAway}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px dashed rgba(160,185,230,.5); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">COME BACK AFTER 3 HOURS</button>\n  </div>\n\n  <sc-if value=\"{{showTip}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 310px; top: 60px; width: 480px; text-align: center; font-size: 13px; font-weight: 800; color: #FFE7A0; text-shadow: 0 1px 8px #05060E, 0 0 3px #05060E; pointer-events: none\">{{tipText}}</div>\n  </sc-if>\n</div>", "props": {"start": "new player", "sound": true}, make: function () { return (class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {"harbour": "assets/b7e4e7c64d7d216636909c1a1b965667.jpg", "sfx": {"ui_tap": "assets/s_tap.wav", "roll_start": "assets/baf9b9db33f2ca6cec6f0d68632b568c.webm", "ring_lock": "assets/19c0841721af5a66946ddfa4a68c110a.webm", "hum": "assets/056e52f72cf1fe20faf1d516ed577901.webm", "reveal_low": "assets/14705d687f15988be0969ec1569402db.webm", "ding": "assets/s_plink.wav", "reveal_rare": "assets/f9ae34ff0b201cb7f09998491b7d7579.webm", "reveal_epic": "assets/288e281cdb64355c546a5e8f139d47ce.webm", "reveal_legend": "assets/fd1c7003b07ea1b4bf6ffbe25e432974.webm", "reveal_mythic": "assets/82a17d9ea473e30f67d25e691c9968d8.webm", "heartbeat": "assets/e5694d457665304990e481f90dc13419.webm", "cut": "assets/109d65033d55efddd508afac789c53b5.webm", "morph": "assets/a92f05cc1f5cd299fd8910bf92b2b3bc.webm", "ignite": "assets/40a4bd79c1891753441012c654666497.webm", "drum": "assets/ef3de6587636a210467fc978b1b9c66b.webm", "hit": "assets/a815fcae6123424c7a4be92853f7abfd.webm", "glory": "assets/32776c6c6b6c96808744ca93243b4e25.webm", "el_bomb": "assets/c9983841b68bd73b4f2d660db26509fe.webm", "el_flower": "assets/15a57d470a8b0e69b533e8eef711defe.webm", "el_ice": "assets/b733e8bc225f786d3bad4c983803b966.webm", "el_fire": "assets/55af862b49462bb37e90f60ec98629e5.webm", "el_dark": "assets/4c0eb281f1afc523893f70f754f0f9f2.webm", "el_bolt": "assets/6d3ba0d840c3e9830a9fd12e88a05c9f.webm", "stash": "assets/6b106dad710eb77f584c082080c92661.webm", "eat": "assets/c0c31991eb671834379c2f21d3e1515c.webm", "power": "assets/48ba821a1f19502f5afad0b64625741a.webm", "letgo": "assets/415caa1e26ae302b8d9c88b70d0476b5.webm", "unlock": "assets/fbdfac9df0440b0785bf552aebe831ce.webm", "coins": "assets/s_pour.mp3", "luck_on": "assets/3b9cacf1e61941fa3be21c5dca1f574f.webm", "slam": "assets/051db2db4dbd300d92311e7986107b51.webm", "horn": "assets/4ddce63459683a1c630ee3cf141c4494.webm", "fanfare": "assets/aa56bee6cee687bb2303c230f8602f69.webm", "plop": "assets/c2ced6a455e55b03c671ca1d59e2a27d.webm", "splash": "assets/331db5bfe2e0a67d085fd2e92a500f5c.webm", "reel": "assets/0212d80df011e89ea62dbd9abda3ea00.webm", "cast": "assets/4c3060098281ce6c85df9f101e3668f5.webm"}};
    // the game's jobs: name, pay for one cycle, the boss that opens it, how many bosses that is (Progression.Jobs; docs/game/07 section 7.3)
    this.JOBS = [['Odd Jobs', 1000, '', 0], ['Dock Work', 2750, 'Captain Ironaxe', 1], ['Delivery Routes', 7500, 'The Clown', 2], ['Village Guard', 20000, 'The Black Cat', 3], ['Bounty Hunting', 55000, 'The Armored Pirate', 4], ['Escort Mission', 150000, 'Shark Captain', 5],
      ['Pirate Raid', 400000, 'The Smoke Marine', 6], ['Navy Evasion', 1100000, 'The Sand Warlord', 8], ['Open Sea Scout', 3000000, 'The Thunder God', 9], ['Warlord Contact', 8000000, 'The Leopard Assassin', 10], ['Revolutionary Work', 22000000, 'The Shadow Warlord', 11],
      ['Navy HQ Defector', 60000000, 'The Magma Admiral', 13], ['Seafist Training', 165000000, 'The Steroid Shark', 14], ['Chemical Smuggling', 450000000, 'The Gas Scientist', 15], ['Colosseum Champion', 1200000000, 'The String Warlord', 16], ['Sweet Domain', 3300000000, 'The Soul Empress', 17], ['Demon Island Raider', 9000000000, 'The Dragon Emperor', 18]];
    this.BOSSES = ['Captain Ironaxe', 'The Clown', 'The Black Cat', 'The Armored Pirate', 'Shark Captain', 'The Smoke Marine', 'The Tin King', 'The Sand Warlord', 'The Thunder God', 'The Leopard Assassin', 'The Shadow Warlord', 'The Light Admiral', 'The Magma Admiral', 'The Steroid Shark', 'The Gas Scientist', 'The String Warlord', 'The Soul Empress', 'The Dragon Emperor'];
    // the knobs: cycle in ms, pay growth per boss beaten, the share paid while away, the hours the hold fills for (free, VIP, VIP+), what a Rush multiplies, minutes a Rush adds
    this.K = { cycle: 10000, perBoss: 1.42, away: 0.25, hours: [4, 8, 12], rush: 3, rushMin: 15, spill: 0.10, spillMax: 6 };      // spill: NEW, not in the game: a coin that lands on the pier is worth this share of a pay when you pick it up
    // where things are in the painting, in board pixels
    this.P = { sign: [234, 262], ship: [520, 392], chest: [322, 570], wallet: [42, 32], lanterns: [[208, 125, 1], [105, 258, 0.9], [20, 347, 0.8], [720, 573, 0.7]], windows: [[414, 250], [507, 312], [345, 272], [548, 346], [578, 356]] };
    var mid = this.props.start === 'a few bosses in';
    this.B = mid ? 3 : 0; this.job = mid ? 2 : -1; this.sel = mid ? 3 : 0; this.cyc = 0; this.wallet = window.WALLET; this.shown = this.wallet; this.done = 0;
    this.pass2 = false; this.vip = 0; this.rushUntil = -1; this.hold = 0; this.holdSecs = 0;
    this.clock = 0; this.lastReal = 0; this.stage = 'idle'; this.MUSIC = 0.34; this.musicBackAt = -1; this.cues = [];
    this.coins = []; this.gp = []; this.fxs = []; this.numList = []; this.tip = null; this.promoAt = -9999; this.payAt = -9999; this.walAt = -9999; this.litAt = -9999; this.litJob = -1; this.rushAt = -9999; this.shake = 0; this.seed = 20261210; this.cid = 0;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 2 ? '#FFC440' : '#A8B8D2') }; });
    this.onSel = this.JOBS.map(function (j, i) { return function (e) { self.grab(e); self.sel = i; self.snd('ui_tap', 0.35); self.forceUpdate(); }; });
    this.onStart = function (e) { self.grab(e); self.startJob(self.sel); };
    this.onCollect = function (e) { self.grab(e); self.collect(); };
    this.onRush = function (e) { self.grab(e); self.rushUntil = Math.max(self.rushUntil, self.clock) + self.K.rushMin * 60000; self.rushAt = self.clock; self.snd('coins', 0.5); self.snd('luck_on', 0.5, 1, 0.1); self.say('Beli Rush: every job on this server pays x' + self.K.rush + ' for ' + self.K.rushMin + ' more minutes.'); };
    this.onPass = function (e) { self.grab(e); self.pass2 = !self.pass2; self.snd(self.pass2 ? 'coins' : 'ui_tap', 0.45); self.say(self.pass2 ? 'In the game this is the 2x Beli pass. Tap again to see the page without it.' : 'Without the 2x Beli pass.'); };
    this.onVip = function (e) { self.grab(e); self.vip = (self.vip + 1) % 3; self.snd('ui_tap', 0.35); self.say(['No VIP: the hold fills for 4 hours.', 'In the game this is VIP: the hold fills for 8 hours.', 'In the game this is VIP+: the hold fills for 12 hours.'][self.vip]); };
    this.onBoss = function (e) { self.grab(e); self.beatBoss(); };
    this.onAway = function (e) { self.grab(e); self.comeBack(3 * 3600); };
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {   // find the canvas once and start the stage; every click also wakes the sound
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; this.glOk = this.glInit(cv); if (cv.addEventListener && !cv.__safe) { cv.__safe = 1; var me = this; cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); me.glOk = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', function () { try { me.glOk = me.glInit(cv); } catch (x) { me.glOk = false; } cv.style.visibility = me.glOk ? '' : 'hidden'; }); } if (!this.glOk && cv.style) cv.style.visibility = 'hidden'; var self = this;
    if (cv.addEventListener) cv.addEventListener('pointerdown', function (ev) { var r = cv.getBoundingClientRect(); self.auInit(); self.pick((ev.clientX - r.left) * 1280 / r.width, (ev.clientY - r.top) * 720 / r.height); });
  }
    // =====================================================================================================
  // THE HARBOUR STAGE (methods of the board's Component class; build.py pastes this file into it)
  // The night-harbour painting with live things on it: real 3D gold coins that tumble, land in the chest and
  // catch the lantern light, sparks, soft lights on the lanterns, then one pass for glow, flash and a gold wash.
  // Everything is placed in board pixels (x right, y down). In Roblox: the painting as an image, the coins as
  // a ViewportFrame coin mesh or a spin flipbook rendered in Blender, the glows as UI images.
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
    // the painting; uRush washes it gold while a Beli Rush runs
    this.pImg = prog(Q, 'uniform sampler2D uTex;uniform float uDim,uRush;varying vec2 vUv;void main(){vec3 c=texture2D(uTex,vec2(vUv.x,1.-vUv.y)).rgb*uDim;c=mix(c,c*vec3(1.40,1.10,.62)+vec3(.05,.03,0.),uRush);gl_FragColor=vec4(c,1.);}');
    // a coin: a real disc with an edge, a stamped star and ring on both faces, lantern light from the upper left with a sharp glint as it turns
    this.pCoin = prog('attribute vec3 aP,aN;uniform mat4 uO,uM;varying vec3 vN;varying vec2 vUv;varying float vF;void main(){vN=normalize((uM*vec4(aN,0.)).xyz);vUv=aP.xy;vF=aN.z;gl_Position=uO*uM*vec4(aP,1.);}',
      'uniform float uDim,uGl;varying vec3 vN;varying vec2 vUv;varying float vF;void main(){vec3 N=normalize(vN),L=normalize(vec3(-.45,-.55,.70)),H=normalize(L+vec3(0.,0.,1.));' +
      'float d=max(dot(N,L),0.),sp=pow(max(dot(N,H),0.),42.),r=length(vUv);vec3 g=vec3(1.,.74,.22);' +
      'if(abs(vF)>.5){float an=atan(vUv.y,vUv.x),k=cos(an*5.)*.10+.34;g*=1.-.22*smoothstep(.80,.84,r);g*=.86+.14*smoothstep(k-.02,k+.02,r);g*=1.-.18*(smoothstep(.66,.69,r)-smoothstep(.71,.74,r));}else g*=.78+.22*abs(sin(atan(vN.y,vN.x)*12.));' +
      'vec3 c=g*(.30+.85*d)+vec3(1.,.93,.70)*sp*(1.1+uGl*2.)+vec3(.20,.30,.55)*pow(1.-abs(N.z),2.)*.25;gl_FragColor=vec4(c*uDim,1.);}');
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
    // the coin: radius 1 in the XY plane, 0.18 thick; a top face, a bottom face and the edge
    var P = [], I = [], n = 24, h = 0.09, a, c, s, i;
    P.push(0, 0, h, 0, 0, 1); for (i = 0; i < n; i++) { a = i / n * 6.2832; P.push(Math.cos(a), Math.sin(a), h, 0, 0, 1); } for (i = 0; i < n; i++) I.push(0, 1 + i, 1 + (i + 1) % n);
    var b0 = n + 1; P.push(0, 0, -h, 0, 0, -1); for (i = 0; i < n; i++) { a = i / n * 6.2832; P.push(Math.cos(a), Math.sin(a), -h, 0, 0, -1); } for (i = 0; i < n; i++) I.push(b0, b0 + 1 + (i + 1) % n, b0 + 1 + i);
    var s0 = 2 * (n + 1); for (i = 0; i < n; i++) { a = i / n * 6.2832; c = Math.cos(a); s = Math.sin(a); P.push(c, s, h, c, s, 0, c, s, -h, c, s, 0); } for (i = 0; i < n; i++) { var p0 = s0 + i * 2, p1 = s0 + ((i + 1) % n) * 2; I.push(p0, p0 + 1, p1, p1, p0 + 1, p1 + 1); }
    this.bCoin = buf(new Float32Array(P)); this.bCoinI = buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER); this.coinN = I.length;
    this.MAXP = 900; this.pArr = new Float32Array(this.MAXP * 8); this.bPart = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferData(gl.ARRAY_BUFFER, this.pArr, gl.DYNAMIC_DRAW);
    this.fScene = fbo(this.gw, this.gh, true); this.fA = fbo(this.gw >> 1, this.gh >> 1); this.fB = fbo(this.gw >> 1, this.gh >> 1);
    this.tBg = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 12, 30, 255]));
    if (typeof Image !== 'undefined') { var im = new Image(); im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, self.tBg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }; im.src = this.A.harbour; }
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
    u = use(this.pImg); tex(u.uTex, 0, this.tBg); gl.uniform1f(u.uDim, S.dim); gl.uniform1f(u.uRush, S.rush); quad(this.pImg);
    // the coins
    if (S.coins.length) { gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); u = use(this.pCoin); gl.uniformMatrix4fv(u.uO, false, this.O);
      attr(this.pCoin, 'aP', this.bCoin, 3, 24, 0); attr(this.pCoin, 'aN', this.bCoin, 3, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bCoinI);
      for (var k = 0; k < S.coins.length; k++) { var c = S.coins[k]; gl.uniformMatrix4fv(u.uM, false, this.mm(this.mT(c.x, c.y, c.z), this.mRx(c.tilt), this.mRy(c.spin), this.mRz(c.a), this.mS(c.r, c.r, c.r))); gl.uniform1f(u.uDim, c.dim); gl.uniform1f(u.uGl, c.gl); gl.drawElements(gl.TRIANGLES, this.coinN, gl.UNSIGNED_SHORT, 0); }
      for (var k2 = 0; k2 < 8; k2++) gl.disableVertexAttribArray(k2); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); }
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
  rushOn() { return this.rushUntil > this.clock; }
  open(j) { return this.B >= this.JOBS[j][3]; }
  best() { var b = 0; for (var j = 0; j < this.JOBS.length; j++) if (this.open(j)) b = j; return b; }
  boosts() { return this.pass2 ? 2 : 1; }
  // one cycle's pay, the game's rule for a job that pays by itself: reward x Beli boosts x 1.42 per boss beaten x the event
  payOf(j, pass, rush) { return Math.floor(this.JOBS[j][1] * (pass === undefined ? this.boosts() : pass) * Math.pow(this.K.perBoss, this.B) * ((rush === undefined ? this.rushOn() : rush) ? this.K.rush : 1)); }
  // what waits after being away: the best open job at 25%, for at most the hold's hours, never more than 3,600 cycles of base pay
  awayPay(secs, vip) { var j = this.best(), s = Math.min(secs, this.K.hours[vip === undefined ? this.vip : vip] * 3600); return Math.min(Math.floor(this.JOBS[j][1] / (this.K.cycle / 1000) * this.boosts() * this.K.away * s), this.JOBS[j][1] * 3600); }
  say(text) { this.tip = { text: text, until: this.clock + 4200 }; this.forceUpdate(); }
  num(x, y, text, size, col) { this.numList.push({ x: x, y: y, text: text, size: size, col: col, at: this.clock }); if (this.numList.length > 8) this.numList.shift(); }
  // coins thrown from a point of the painting into the chest (a few miss and land on the pier)
  throwCoins(n, sx, sy, gap, spill) {
    var rest = 0; for (var q = 0; q < this.coins.length; q++) if (this.coins[q].st === 'rest' && !this.coins[q].pier) rest++;
    var onPier = 0; for (var w = 0; w < this.coins.length; w++) if (this.coins[w].tip) onPier++;
    for (var i = 0; i < n; i++) { var pier = i < (spill || 0) && onPier + i < this.K.spillMax, rr = Math.sqrt(this.rand()), an = this.rand() * 6.283;
      this.coins.push({ id: this.cid++, st: 'fly', pier: pier, tip: pier, sx: sx + (this.rand() - 0.5) * 30, sy: sy + (this.rand() - 0.5) * 20, tx: pier ? 428 + this.rand() * 240 : this.P.chest[0] + Math.cos(an) * rr * 56, ty: pier ? 608 + this.rand() * 30 : this.P.chest[1] + Math.sin(an) * rr * 11 - Math.min(22, (rest + i) * 0.2),
        t0: this.clock + i * (gap || 42), dur: 620 + this.rand() * 260, arc: 110 + this.rand() * 90, r: 13 + this.rand() * 4, a: this.rand() * 6.283, va: (this.rand() - 0.5) * 9, tilt: this.rand() * 6.283, vt: 7 + this.rand() * 8, spin: this.rand() * 6.283, vs: 5 + this.rand() * 9, rt: 1.10 + this.rand() * 0.22, x: sx, y: sy }); }
  }
  pay() {
    var amt = this.payOf(this.job), c = this.P.chest;
    this.wallet += amt; this.done++; this.payAt = this.clock; this.walAt = this.clock + 700;
    this.throwCoins(Math.max(5, Math.min(16, Math.round(2 + Math.log(amt) / Math.LN10 * 2.4)) * (this.rushOn() ? 2 : 1)), this.P.ship[0], this.P.ship[1], 42, 1);
    this.num(c[0] - 10, c[1] - 62, '+' + this.fmt(amt), 30, this.rushOn() ? '#FFF1B0' : '#FFE7A0');
    this.snd('coins', 0.32, 0.94 + this.rand() * 0.12, 0.55);
    if (this.done === 1) this.say('It keeps paying while you fight, train or roll.');
  }
  startJob(j) {
    var J = this.JOBS[j], was = this.job, s = this.P.sign, self = this;
    if (!this.open(j)) { this.snd('ui_tap', 0.45, 0.6); this.say('Beat ' + J[2] + ' to unlock ' + J[0] + '.'); return; }
    if (j === was) return;
    this.job = j; this.cyc = 0; this.promoAt = this.clock; this.shake = 9; this.stage = 'work';
    this.throwCoins(was >= 0 && j > was ? 26 : 10, s[0], s[1] + 30, 26, was >= 0 && j > was ? 3 : 1);
    this.num(s[0] - 80, s[1] - 128, was < 0 ? 'HIRED!' : j > was ? 'PAY x' + (J[1] / this.JOBS[was][1]).toFixed(2) : 'SWITCHED', 40, '#FFE7A0');
    for (var i = 0; i < 46; i++) { var a = this.rand() * 6.283, v = 120 + this.rand() * 260; this.gp.push({ x: s[0], y: s[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, s: 5 + this.rand() * 7, c: [1, 0.78, 0.3], a: 1, l: 0, m: 0.5 + this.rand() * 0.5 }); }
    this.fxs.push({ x: s[0], y: s[1], s: 260, kind: 1, col: [1, 0.8, 0.4], at: this.clock, life: 600 });
    this.snd('stash', 0.6); this.snd('coins', 0.4, 1, 0.2); if (was >= 0 && j > was) this.snd('glory', 0.4, 1, 0.1);
  }
  pick(x, y) {   // a tap on the stage: a coin lying on the pier is picked up
    var best = null, bd = 34 * 34; for (var i = 0; i < this.coins.length; i++) { var k = this.coins[i]; if (!k.tip || k.st !== 'rest') continue; var d = (k.x - x) * (k.x - x) + (k.y - y) * (k.y - y); if (d < bd) { bd = d; best = k; } }
    if (!best) return; var w = this.P.wallet, amt = Math.max(1, Math.floor(this.payOf(this.job >= 0 ? this.job : this.best()) * this.K.spill));
    best.st = 'col'; best.tip = false; best.sx = best.x; best.sy = best.y; best.tx = w[0]; best.ty = w[1]; best.t0 = this.clock; best.dur = 520; best.arc = 90; best.va = 9; best.vt = 10; best.vs = 11;
    this.wallet += amt; this.walAt = this.clock + 500; this.picked = (this.picked || 0) + 1; this.num(best.x - 20, best.y - 40, '+' + this.fmt(amt), 22, '#FFF1B0'); this.snd('ding', 0.3, 1.25 + 0.05 * (this.picked % 5));
  }
  beatBoss() {   // DEMO: what the page does when a boss falls somewhere else in the game
    if (this.B >= this.BOSSES.length) return;
    var name = this.BOSSES[this.B]; this.B++;
    var got = -1; for (var j = 0; j < this.JOBS.length; j++) if (this.JOBS[j][3] === this.B) got = j;
    this.litAt = this.clock; this.litJob = got; if (got >= 0) this.sel = got;
    this.snd('unlock', 0.5); this.snd('ding', 0.35, 1.2, 0.25);
    this.say(name + ' beaten: every job pays ' + Math.round((this.K.perBoss - 1) * 100) + '% more' + (got >= 0 ? ', and ' + this.JOBS[got][0] + ' is open.' : '.'));
  }
  comeBack(secs) {   // DEMO: the hold after time away
    var cap = this.K.hours[this.vip] * 3600; this.holdSecs = Math.min(cap, this.holdSecs + secs); this.hold = this.awayPay(this.holdSecs);
    var c = this.P.chest; for (var i = 0; i < 60; i++) { var rr = Math.sqrt(this.rand()), an = this.rand() * 6.283, pier = i % 3 === 0;
      this.coins.push({ id: this.cid++, st: 'rest', pier: pier, x: pier ? 410 + this.rand() * 270 : c[0] + Math.cos(an) * rr * 60, y: pier ? 610 + this.rand() * 34 : c[1] + Math.sin(an) * rr * 12 - 4 - this.rand() * 24, r: 10 + this.rand() * 3, a: this.rand() * 6.283, tilt: 1.10 + this.rand() * 0.22, spin: (this.rand() - 0.5) * 0.3, restAt: this.clock - 999 }); }
    this.snd('coins', 0.45); this.say('Your crew kept working while you were away.');
  }
  collect() {
    if (this.hold <= 0) return;
    var amt = this.hold, w = this.P.wallet, n = 0; this.hold = 0; this.holdSecs = 0; this.wallet += amt; this.walAt = this.clock + 900; this.shake = 7;
    for (var i = 0; i < this.coins.length; i++) { var c = this.coins[i]; if (c.st !== 'rest' || c.tip) continue; c.st = 'col'; c.sx = c.x; c.sy = c.y; c.tx = w[0]; c.ty = w[1]; c.t0 = this.clock + n * 14; c.dur = 620 + this.rand() * 300; c.arc = 60 + this.rand() * 120; c.va = (this.rand() - 0.5) * 12; c.vt = 9; c.vs = 10; n++; }
    this.num(this.P.chest[0] - 40, this.P.chest[1] - 90, '+' + this.fmt(amt), 44, '#FFF1B0');
    this.fxs.push({ x: this.P.chest[0], y: this.P.chest[1], s: 300, kind: 1, col: [1, 0.85, 0.45], at: this.clock, life: 700 });
    this.snd('coins', 0.55); this.snd('coins', 0.4, 1.15, 0.35); this.snd('ding', 0.35, 1, 0.9);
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
    var c = this.clock, self = this, i;
    this.shake *= Math.pow(0.02, dt);
    if (this.job >= 0) { this.cyc += dtm; if (this.cyc >= this.K.cycle) { this.cyc -= this.K.cycle; this.pay(); } }
    // coins: flying to the chest, lying there, or flying to your Beli
    var keep = [], lying = 0;
    for (i = this.coins.length - 1; i >= 0; i--) if (this.coins[i].st === 'rest' && !this.coins[i].pier) lying++;
    for (i = 0; i < this.coins.length; i++) { var k = this.coins[i];
      if (k.st === 'rest') { if (!k.pier && lying > 120) { lying--; continue; } if (k.pier && c - k.restAt > 45000 && this.hold <= 0) continue; keep.push(k); continue; }
      var u = (c - k.t0) / k.dur;
      if (u < 0) { k.hide = true; keep.push(k); continue; } k.hide = false;
      if (u >= 1) { if (k.st === 'col') { this.gp.push({ x: k.tx + (this.rand() - 0.5) * 20, y: k.ty + (this.rand() - 0.5) * 16, vx: (this.rand() - 0.5) * 160, vy: (this.rand() - 0.5) * 160, g: 0, s: 3.5, c: [1, 0.72, 0.25], a: 0.6, l: 0, m: 0.3 }); continue; }
        k.st = 'rest'; k.x = k.tx; k.y = k.ty; k.tilt = k.rt; k.spin = (this.rand() - 0.5) * 0.3; k.r *= k.tip ? 1 : 0.78; k.restAt = c; if (k.tip && !this.toldSpill) { this.toldSpill = true; this.say('A coin spilled on the pier. Tap it: it is yours.'); } for (var q = 0; q < 2; q++) this.gp.push({ x: k.x, y: k.y, vx: (this.rand() - 0.5) * 140, vy: -40 - this.rand() * 120, g: 420, s: 4 + this.rand() * 4, c: [1, 0.8, 0.35], a: 1, l: 0, m: 0.3 + this.rand() * 0.3 }); keep.push(k); continue; }
      var e = k.st === 'col' ? u * u : u; k.x = k.sx + (k.tx - k.sx) * e; k.y = k.sy + (k.ty - k.sy) * e - k.arc * 4 * u * (1 - u); k.a += k.va * dt; k.tilt += k.vt * dt; k.spin += k.vs * dt; keep.push(k); }
    this.coins = keep;
    var out = []; for (i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; out.push(p); } this.gp = out;
    this.fxs = this.fxs.filter(function (f) { return c - f.at < f.life; });
    this.numList = this.numList.filter(function (n) { return c - n.at < 1500; });
    if (c >= this.walAt - 700) this.shown += (this.wallet - this.shown) * Math.min(1, dt * 7); if (Math.abs(this.wallet - this.shown) < 1) this.shown = this.wallet;
    if (this.tip && c > this.tip.until) this.tip = null;
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (x) { this.glErr = String(x); this.glOk = false; } }
    this.setState({ t: c });
  }
  // everything the picture needs for this instant
  state3d() {
    var c = this.clock, t = c / 1000, P = this.P, cl = function (x) { return Math.max(0, Math.min(1, x)); }, i;
    var pk = cl(1 - (c - this.promoAt) / 600), pay = cl(1 - (c - this.payAt - 600) / 500) * (c - this.payAt > 600 ? 1 : 0), rush = this.rushOn(), rk = cl(1 - (c - this.rushAt) / 900), wv = (c - this.promoAt) / 700;
    var S = { dim: 1, rush: rush ? 0.5 + 0.06 * Math.sin(t * 2.2) : 0, coins: [], fx: [], zoom: 1.02 + 0.045 * pk * pk, focus: [P.sign[0] + 120, P.sign[1] + 60], shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake],
      flash: 0.30 * pk * pk + 0.35 * rk * rk, flashCol: [1, 0.86, 0.5], vig: 0.42, shock: [P.sign[0], P.sign[1], wv > 0 && wv < 1 ? wv * 0.55 : 9, wv > 0 && wv < 1 ? 1 - wv : 0], bloom: 0.85 + 0.5 * pk + 0.3 * pay };
    for (i = 0; i < this.coins.length; i++) { var k = this.coins[i]; if (k.hide) continue; var rest = k.st === 'rest', land = rest ? cl(1 - (c - k.restAt) / 260) : 0;
      S.coins.push({ x: k.x, y: k.y - (rest ? 7 * land * Math.abs(Math.sin(land * 6)) : 0), z: rest ? 30 + k.y * 0.2 : 220, r: k.r, a: k.a, tilt: k.tilt, spin: k.spin, dim: rest ? 0.92 : 1.08, gl: rest ? Math.pow(Math.max(0, Math.sin(t * 1.3 + k.id * 7.13)), 24) : 0.4 }); }
    for (i = 0; i < this.coins.length; i++) { var tc = this.coins[i]; if (tc.tip && tc.st === 'rest') S.fx.push({ x: tc.x, y: tc.y, s: 44, kind: 0, col: [1, 0.8, 0.35], a: 0.30 + 0.16 * Math.sin(t * 5 + tc.id) }); }
    for (i = 0; i < P.windows.length; i++) S.fx.push({ x: P.windows[i][0], y: P.windows[i][1], s: 46, kind: 0, col: [1, 0.6, 0.2], a: 0.16 + 0.07 * Math.sin(t * 2.3 + i * 1.7) * Math.sin(t * 5.1 + i) });
    for (i = 0; i < P.lanterns.length; i++) { var L = P.lanterns[i], fl = 0.72 + 0.16 * Math.sin(t * 7.3 + i * 2.1) * Math.sin(t * 3.1 + i) + 0.6 * pk; S.fx.push({ x: L[0], y: L[1], s: 120 * L[2], kind: 0, col: [1, 0.55, 0.16], a: 0.30 * fl }); }
    if (this.job >= 0) { var ch = cl((this.cyc / this.K.cycle - 0.7) / 0.3); if (ch > 0) { S.fx.push({ x: P.ship[0], y: P.ship[1], s: 50 + 70 * ch, kind: 0, col: [1, 0.78, 0.3], a: 0.55 * ch }); S.fx.push({ x: P.ship[0], y: P.ship[1], s: 26 + 30 * ch, kind: 3, col: [1, 0.95, 0.7], a: ch * ch, rot: t * 2 }); } }      // the next pay gathers on the ship before it flies
    S.fx.push({ x: P.chest[0], y: P.chest[1] - 6, s: 150, kind: 0, col: [1, 0.72, 0.25], a: 0.16 + 0.5 * pay + 0.05 * Math.sin(t * 2) + (this.hold > 0 ? 0.22 + 0.1 * Math.sin(t * 5) : 0) });
    for (i = 0; i < 7; i++) { var tw = Math.pow(Math.max(0, Math.sin(t * (0.7 + i * 0.13) + i * 1.9)), 12); if (tw > 0.02) S.fx.push({ x: 760 + ((i * 137) % 480), y: 40 + ((i * 71) % 170), s: 16, kind: 3, col: [0.8, 0.9, 1], a: 0.8 * tw }); }
    for (i = 0; i < this.fxs.length; i++) { var f = this.fxs[i], fk = (c - f.at) / f.life; S.fx.push({ x: f.x, y: f.y, s: f.s, kind: f.kind, col: f.col, a: (1 - fk) * 0.9, k: fk * 0.95 }); }
    if (this.litJob >= 0 && c - this.litAt < 900) { var lk = (c - this.litAt) / 900, lp = this.ladPos(this.litJob); S.fx.push({ x: lp[0], y: lp[1], s: 90, kind: 1, col: [1, 0.8, 0.4], a: 1 - lk, k: lk * 0.9 }); S.fx.push({ x: lp[0], y: lp[1], s: 80, kind: 0, col: [1, 0.75, 0.3], a: 0.8 * (1 - lk) }); }
    return S;
  }
  ladPos(i) { return [812 + 20 + (i % 9) * 46 + 18, 70 + 218 + Math.floor(i / 9) * 46 + 18]; }      // the middle of a job's lantern, in board pixels
  renderVals() {
    this.setup();
    var self = this, c = this.clock, t = c / 1000, J = this.JOBS, K = this.K, none = 'display:none', cl = function (x) { return Math.max(0, Math.min(1, x)); };
    var job = this.job, sel = this.sel, pj = job >= 0 ? job : sel, SJ = J[sel], rush = this.rushOn(), pk = cl(1 - (c - this.promoAt) / 450), wp = cl(1 - Math.abs(c - this.walAt) / 300);
    var payNow = job >= 0 ? this.payOf(job) : 0, payPj = this.payOf(pj), bossMult = Math.pow(K.perBoss, this.B);
    var rows = [{ label: J[pj][0] + ': base pay', val: this.fmt(J[pj][1]), style: 'top:36px', lStyle: 'color:#EEF2F8', vStyle: 'color:#EEF2F8' },
      { label: this.B + (this.B === 1 ? ' boss' : ' bosses') + ' beaten (+' + Math.round((K.perBoss - 1) * 100) + '% each)', val: 'x' + bossMult.toFixed(2), style: 'top:64px', lStyle: 'color:' + (this.B ? '#EEF2F8' : '#8FA0C2'), vStyle: 'color:' + (this.B ? '#7BF0A4' : '#8FA0C2') }];
    var lads = J.map(function (j, i) { var op = self.open(i), cur = i === job, se = i === sel, lit = i === self.litJob ? cl(1 - (c - self.litAt) / 900) : 0;
      return { tap: self.onSel[i], text: op ? String(i + 1) : '', style: 'left:' + (20 + (i % 9) * 46) + 'px;top:' + (218 + Math.floor(i / 9) * 46) + 'px;' + (op ? 'background:radial-gradient(circle at 40% 35%,#FFE9A8,#FFB428 55%,#A8660A);color:#2A1406;border:2px solid ' + (cur ? '#FFFFFF' : '#5A3606') + ';box-shadow:0 0 ' + (cur ? 16 + 5 * Math.sin(t * 4) : 7 + 20 * lit).toFixed(0) + 'px rgba(255,180,40,' + (cur ? 0.95 : 0.55) + ')' : 'background:rgba(10,14,30,.9);border:1.5px solid rgba(160,185,230,.28);color:#5A6A8C') + (se ? ';outline:2px solid #7BF0A4;outline-offset:3px' : '') + ';transform:scale(' + (1 + 0.35 * lit).toFixed(2) + ')' }; });
    var bestJ = this.best(), openSel = this.open(sel), better = openSel && sel > job, nx = -1; for (var q = 0; q < J.length; q++) if (!this.open(q)) { nx = q; break; }
    var hrs = K.hours[this.vip], capPay = this.awayPay(hrs * 3600), nextVip = this.vip < 2 ? this.awayPay(K.hours[this.vip + 1] * 3600, this.vip + 1) : 0, rLeft = Math.max(0, (this.rushUntil - c) / 1000), rm = Math.floor(rLeft / 60), rs = Math.floor(rLeft % 60);
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:3px solid #2A1406', plain = 'background:rgba(10,14,30,.88);color:#8FA0C2;border:2px solid rgba(160,185,230,.35)', green = 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:3px solid #0B2A10';
    return {
      tabs: this.tabs, rows: rows, lads: lads, bgStyle: 'background-image:url(' + this.A.harbour + ')',
      nums: this.numList.map(function (n) { var k = (c - n.at) / 1500, pop = cl(k / 0.08); return { text: n.text, style: 'left:' + n.x + 'px;top:' + (n.y - 46 * k).toFixed(1) + 'px;font-size:' + n.size + 'px;color:' + n.col + ';opacity:' + cl((1 - k) / 0.3).toFixed(2) + ';transform:scale(' + (0.5 + 0.5 * pop + 0.25 * Math.max(0, 1 - k / 0.2)).toFixed(2) + ')' }; }),
      walText: this.fmt(Math.round(this.shown)), walStyle: 'transform:scale(' + (1 + 0.14 * wp).toFixed(3) + ')', coinStyle: 'transform:scale(' + (1 + 0.2 * wp).toFixed(3) + ')',
      rateText: job >= 0 ? '+' + this.fmt(payNow * 60000 / K.cycle) + ' A MINUTE' + (rush ? '  ·  RUSH x' + K.rush : '') : 'NO INCOME YET', rateStyle: 'color:' + (job >= 0 ? '#7BF0A4' : '#8FA0C2'),
      signTop: job >= 0 ? 'WORKING NOW' : 'NO JOB YET', signName: job >= 0 ? J[job][0].toUpperCase() : 'PICK A JOB', signNameStyle: 'font-size:' + (job >= 0 && J[job][0].length > 13 ? 17 : 21) + 'px',
      signStyle: 'transform:rotate(-1.2deg) scale(' + (1 + 0.45 * pk * pk).toFixed(3) + ')', signPay: job >= 0 ? '+' + this.fmt(payNow) : 'IT PAYS', signSub: job >= 0 ? 'EVERY 10 SECONDS' : 'BY ITSELF, FOREVER',
      ringStyle: 'background:conic-gradient(#FFE9BF ' + (job >= 0 ? this.cyc / K.cycle * 100 : 0).toFixed(1) + '%,rgba(20,10,3,.6) 0)', ringText: job >= 0 ? String(Math.ceil((K.cycle - this.cyc) / 1000)) : '?',
      ruBox: rush ? 'background:rgba(40,26,4,.92);border-color:#FFC440;box-shadow:0 0 ' + (16 + 6 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,196,64,.7)' : 'background:rgba(10,14,30,.85);border-color:rgba(160,185,230,.3)',
      ruFill: 'width:' + (rush ? Math.min(100, rLeft / 1800 * 100) : 0).toFixed(1) + '%;background:linear-gradient(90deg,rgba(255,196,64,.10),rgba(255,196,64,.34))', ruLabel: rush && rLeft < 60 ? 'ENDING SOON' : 'SERVER BELI RUSH', ruLabelStyle: 'color:' + (rush ? '#FFC440' : '#8FA0C2'),
      ruVal: rush ? 'x' + K.rush + '  ' + rm + ':' + (rs < 10 ? '0' : '') + rs : 'OFF', ruValStyle: 'color:' + (!rush ? '#5A6A8C' : rLeft < 60 ? '#FF9A6A' : '#FFFFFF'),
      ruOdds: (rush ? 'YOU: ' : 'x' + K.rush + ' = ') + this.fmt(this.payOf(pj, undefined, true) * 60000 / K.cycle) + ' A MINUTE', ruOddsStyle: 'color:' + (rush ? '#FFE7A0' : '#8FA0C2'), ruBuy: this.onRush,
      payTitle: job >= 0 ? 'WHAT YOUR JOB PAYS' : 'WHAT ' + J[pj][0].toUpperCase() + ' WOULD PAY',
      passTap: this.onPass, passLabel: '2x Beli pass', passVal: this.pass2 ? 'x2' : 'WITH IT: ' + this.fmt(this.payOf(pj, 2) * 60000 / K.cycle) + ' A MINUTE', passStyle: this.pass2 ? 'background:rgba(123,240,164,.14);border:1.5px solid rgba(123,240,164,.6);color:#7BF0A4' : 'background:rgba(255,196,64,.08);border:1.5px dashed rgba(255,196,64,.6);color:#FFE7A0',
      totVal: this.fmt(payPj), totStyle: 'transform-origin:0 50%;transform:scale(' + (1 + 0.18 * cl(1 - (c - this.payAt) / 300)).toFixed(3) + ')', minVal: this.fmt(payPj * 60000 / K.cycle),
      ladTitle: 'ALL ' + J.length + ' JOBS  ·  ' + (bestJ + 1) + ' OPEN',
      selBox: 'background:' + (better ? 'rgba(255,196,64,.10)' : 'rgba(255,255,255,.04)') + ';border:1.5px solid ' + (better ? 'rgba(255,196,64,.7)' : 'rgba(160,185,230,.25)'),
      selTag: 'JOB ' + (sel + 1) + ' OF ' + J.length, selTagStyle: 'color:' + (openSel ? '#FFC440' : '#8FA0C2'), selName: SJ[0].toUpperCase(), selPay: this.fmt(this.payOf(sel)) + ' every 10 s',
      selNote: !openSel ? 'Beat ' + SJ[2] + ' to unlock it.' : sel === job ? 'You are working this job.' : job < 0 ? 'It pays while you fight, train or roll.' : sel > job ? 'Pays ' + (SJ[1] / J[job][1]).toFixed(2) + ' times your job.' : 'Pays less than your job.',
      selNoteStyle: 'color:' + (!openSel ? '#FF9A8A' : better ? '#7BF0A4' : '#A9BBDB'),
      start: this.onStart, startText: !openSel ? 'LOCKED' : sel === job ? 'WORKING' : job < 0 ? 'START' : sel > job ? 'PROMOTION' : 'SWITCH', startSub: !openSel ? 'BEAT THE BOSS' : sel === job ? 'PAYS BY ITSELF' : job < 0 ? 'START WORKING' : sel > job ? 'TAKE THE BETTER JOB' : 'PAYS LESS',
      startStyle: (!openSel || sel === job ? plain : better ? gold + ';animation:pulse 1.1s ease-in-out infinite' : plain.replace('#8FA0C2', '#EEF2F8')),
      holdBox: this.hold > 0 ? 'background:rgba(40,26,4,.90);border-color:#FFC440;box-shadow:0 0 ' + (18 + 8 * Math.sin(t * 5)).toFixed(0) + 'px rgba(255,196,64,.55)' : 'background:rgba(6,10,24,.78);border-color:rgba(160,185,230,.28)',
      holdTitle: this.hold > 0 ? 'THE HOLD  ·  EARNED WHILE YOU WERE AWAY' : 'THE HOLD  ·  WAITING WHEN YOU COME BACK', holdTitleStyle: 'color:' + (this.hold > 0 ? '#FFC440' : '#A9BBDB'),
      holdVal: this.hold > 0 ? this.fmt(this.hold) : 'UP TO ' + this.fmt(capPay), holdValStyle: 'color:' + (this.hold > 0 ? '#FFE7A0' : '#EEF2F8'),
      holdFill: 'width:' + (this.hold > 0 ? this.holdSecs / (hrs * 3600) * 100 : 0).toFixed(1) + '%;background:#FFC440;box-shadow:0 0 8px #FFC440',
      holdNote: this.hold > 0 ? Math.round(this.holdSecs / 360) / 10 + ' of ' + hrs + ' hours filled' : Math.round(K.away * 100) + '% pay while you are away, for ' + hrs + ' hours', holdNoteStyle: 'color:#A9BBDB',
      showCollect: this.hold > 0, collect: this.onCollect, showVip: this.hold <= 0, vipTap: this.onVip, vipText: this.vip < 2 ? (this.vip ? 'VIP+' : 'VIP') + ': ' + K.hours[this.vip + 1] + ' HOURS' : 'VIP+ ACTIVE', vipSub: this.vip < 2 ? 'UP TO ' + this.fmt(nextVip) : K.hours[2] + ' HOURS',
      demoBoss: this.onBoss, demoBossText: this.B < this.BOSSES.length ? 'BEAT ' + this.BOSSES[this.B].toUpperCase() : 'ALL BOSSES BEATEN', demoAway: this.onAway,
      showTip: !!this.tip, tipText: this.tip ? this.tip.text : ''
    };
  }
}); } };
