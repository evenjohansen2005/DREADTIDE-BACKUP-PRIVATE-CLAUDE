PAGES["train"] = {"head": "\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Luckiest+Guy&amp;family=Michroma&amp;family=Roboto+Mono:wght@500;700&amp;family=Figtree:wght@600;700;800;900&amp;display=swap\" rel=\"stylesheet\">\n<style>\nbody{margin:0;background:#000}\nbutton{font-family:inherit;cursor:pointer}\n.buy{transition:transform .16s cubic-bezier(.2,1.6,.4,1),filter .16s}.buy:hover{transform:translateY(-3px) scale(1.03);filter:brightness(1.12)}.buy:active{transform:translateY(3px) scale(.96)}\n.card{transition:transform .2s cubic-bezier(.2,1.7,.4,1)}.card:hover{transform:translateX(-6px)}\n.nv{transition:transform .22s cubic-bezier(.2,1.7,.4,1)}.nv:hover{transform:translateY(-8px) scale(1.12)}\n@keyframes up{from{transform:translateY(18px);opacity:0}to{transform:none;opacity:1}}\n@keyframes drop{from{transform:translateY(-70px);opacity:0}to{transform:none;opacity:1}}\n@keyframes riseIn{from{transform:translateY(90px)}to{transform:none}}\n@keyframes ring{from{transform:scale(.3);opacity:1}to{transform:scale(2.6);opacity:0}}\n@keyframes floatUp{0%{transform:translateY(10px) scale(.6);opacity:0}15%{transform:translateY(0) scale(1.15);opacity:1}100%{transform:translateY(-70px) scale(1);opacity:0}}\n@keyframes glow{0%,100%{opacity:.5}50%{opacity:1}}\n@keyframes mote{0%{transform:translate(0,0);opacity:0}15%{opacity:var(--o)}85%{opacity:var(--o)}100%{transform:translate(-46px,64px);opacity:0}}\n@keyframes beam{0%,100%{opacity:.55}50%{opacity:.9}}\n</style>\n", "tpl": "\n\n<div onMouseMove=\"{{move}}\" style=\"width: 1280px; height: 720px; position: relative; overflow: hidden; background: #060B16; color: #EEF2F8; font-family: Figtree, system-ui, sans-serif; user-select: none\">\n\n  <!-- ============ the place: a painted training ground. Everything in it moves as one camera ============ -->\n  <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; transform-origin: 652px 560px; {{cam}}\">\n    <img src=\"assets/0689c597a0f73f33b9fc5da037dcdab4.jpg\" alt=\"\" style=\"position: absolute; left: -40px; top: -40px; width: 1360px; height: 765px\">\n    <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; {{tint}}\"></div>\n    <sc-for list=\"{{motes}}\" as=\"m\" hint-placeholder-count=\"20\"><div style=\"{{m.style}}\"></div></sc-for>\n\n    <!-- on the floor: the glow of the cracks, the shadow, and the ring that counts the hits -->\n    <div style=\"position: absolute; {{backGlow}}\"></div>\n    <div style=\"position: absolute; {{ringLine}}\"></div>\n    <div style=\"position: absolute; {{floorGlow}}\"></div>\n    <div style=\"position: absolute; {{shadow}}\"></div>\n    <sc-for list=\"{{ticks}}\" as=\"k\" hint-placeholder-count=\"12\"><div style=\"{{k.style}}\"></div></sc-for>\n    <div style=\"position: absolute; {{aim}}\"></div>\n    <div style=\"position: absolute; {{approach}}\"></div>\n    <div style=\"position: absolute; {{dust}}\"></div>\n\n    <!-- Sight Haki: the line on the floor is how far you can see. A ball only shows its path once it is past that line -->\n    <div style=\"position: absolute; left: -40px; top: -40px; width: 1360px; height: 800px; pointer-events: none; {{dark}}\"></div>\n    <div style=\"position: absolute; {{sightLine}}\"></div>\n    <div style=\"position: absolute; {{sightTag}}\">{{sightText}}</div>\n    <div style=\"position: absolute; {{ballShadow}}\"></div>\n    <div style=\"position: absolute; {{ballPath}}\"></div>\n    <div style=\"position: absolute; {{ballHalo}}\"></div>\n    <img src=\"{{ballSrc}}\" alt=\"\" style=\"position: absolute; {{ballStyle}}\">\n    <div style=\"position: absolute; {{swoosh}}\"></div>\n\n    <!-- King's Haki: they drop when you look at them -->\n    <div style=\"position: absolute; {{roarRing}}\"></div>\n    <sc-for list=\"{{crowd}}\" as=\"e\" hint-placeholder-count=\"0\"><img src=\"{{e.src}}\" alt=\"\" style=\"position: absolute; {{e.style}}\"></sc-for>\n    <img src=\"assets/9309680a207e9577aa4764f4287fc7d9.jpg\" alt=\"\" style=\"position: absolute; left: -28px; top: 60px; width: 1360px; height: 800px; object-fit: cover; pointer-events: none; mix-blend-mode: screen; {{boltStyle}}\">\n\n    <!-- the thing you break: rendered in 3D, six stages of cracks, then a real shatter -->\n    <div style=\"position: absolute; overflow: hidden; {{objA}}\"><img src=\"{{sheetS}}\" alt=\"\" style=\"position: absolute; max-width: none; {{imgA}}\"></div>\n    <div style=\"position: absolute; overflow: hidden; {{objB}}\"><img src=\"{{sheetS}}\" alt=\"\" style=\"position: absolute; max-width: none; {{imgB}}\"></div>\n    <div style=\"position: absolute; overflow: hidden; {{boom}}\"><img src=\"{{sheetB}}\" alt=\"\" style=\"position: absolute; max-width: none; {{imgBoom}}\"></div>\n\n    <!-- your hit -->\n    <div style=\"position: absolute; {{comet}}\"></div>\n    <div style=\"position: absolute; {{impact}}\"></div>\n    <sc-for list=\"{{sparks}}\" as=\"p\" hint-placeholder-count=\"0\"><div style=\"{{p.style}}\"></div></sc-for>\n  </div>\n  <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 170px; pointer-events: none; background: linear-gradient(180deg, rgba(3,6,14,.82), rgba(3,6,14,0))\"></div>\n  <div style=\"position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 170px 40px rgba(0,0,0,.6)\"></div>\n\n  <!-- header -->\n  <div style=\"position: absolute; left: 28px; top: 12px; display: flex; flex-direction: column; animation: drop .45s cubic-bezier(.2,1.4,.4,1) both\">\n    <span style=\"font-family: Michroma, sans-serif; font-size: 10px; letter-spacing: 4px; color: #A9BBDB\">TRAINING</span>\n    <h1 style=\"margin: 0; font-family: 'Luckiest Guy', cursive; font-weight: 400; font-size: 30px; line-height: 1.05; letter-spacing: 1px; color: #FFC440; -webkit-text-stroke: 3px #2A1406; paint-order: stroke fill\">THE TRAINING GROUND</h1>\n  </div>\n  <div style=\"position: absolute; right: 28px; top: 14px; display: flex; align-items: center; gap: 7px; animation: drop .45s cubic-bezier(.2,1.4,.4,1) .08s both\">\n    <div style=\"display: flex; flex-direction: column; align-items: center; padding: 4px 12px; border-radius: 11px; background: rgba(8,14,28,.72); border: 1.5px solid rgba(140,165,210,.35)\"><span style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; color: #A9BBDB\">BUILD</span><span style=\"font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1.1; color: #DCE4F0\">×6.20</span></div>\n    <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 16px; color: #7F92B6\">×</span>\n    <div style=\"display: flex; flex-direction: column; align-items: center; padding: 4px 12px; border-radius: 11px; background: rgba(44,30,6,.85); border: 1.5px solid #FFC440; {{trainChip}}\"><span style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; color: #FFE7A0\">TRAINING</span><span style=\"font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1.1; color: #FFC440\">×{{trainText}}</span></div>\n    <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 16px; color: #7F92B6\">×</span>\n    <div style=\"display: flex; flex-direction: column; align-items: center; padding: 4px 12px; border-radius: 11px; background: rgba(8,14,28,.72); border: 1.5px solid rgba(140,165,210,.35)\"><span style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; color: #A9BBDB\">LEGACY</span><span style=\"font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1.1; color: #DCE4F0\">×1.69</span></div>\n    <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 16px; color: #7F92B6\">=</span>\n    <div style=\"display: flex; flex-direction: column; align-items: center; padding: 4px 14px; border-radius: 11px; background: linear-gradient(180deg, rgba(255,196,64,.3), rgba(255,196,64,.1)); border: 1.5px solid rgba(255,196,64,.75)\"><span style=\"font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; color: #FFE7A0\">YOUR POWER</span><span style=\"font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1.05; color: #FFFFFF; -webkit-text-stroke: 2px #2A1406; paint-order: stroke fill\">×{{powerText}}</span></div>\n  </div>\n\n  <!-- what you are training, said plainly -->\n  <div style=\"position: absolute; left: 320px; top: 70px; width: 664px; text-align: center; pointer-events: none; animation: up .4s ease-out .15s both\">\n    <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 30px; line-height: 1.1; letter-spacing: 1px; color: #FFFFFF; -webkit-text-stroke: 3px #0A1222; paint-order: stroke fill; display: inline-block; {{levelPop}}\">{{headText}}</span>\n    <div style=\"font-size: 15px; font-weight: 800; text-shadow: 0 2px 8px #050A14, 0 0 2px #050A14; {{featStyle}}\">{{featText}}</div>\n  </div>\n\n  <!-- left: your own numbers -->\n  <div style=\"position: absolute; left: 24px; top: 92px; width: 272px; box-sizing: border-box; padding: 14px 16px; border-radius: 18px; background: rgba(8,14,28,.66); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); border: 1.5px solid rgba(160,185,230,.32); box-shadow: 0 10px 30px rgba(0,0,0,.35); display: flex; flex-direction: column; gap: 8px; animation: up .5s cubic-bezier(.2,1.2,.4,1) .2s both\">\n    <span style=\"font-family: Michroma, sans-serif; font-size: 10px; line-height: 14px; letter-spacing: 3px; color: #A9BBDB\">THIS MAKES YOU</span>\n    <sc-for list=\"{{stats}}\" as=\"x\" hint-placeholder-count=\"4\">\n      <div style=\"{{x.row}}\">\n        <span style=\"{{x.dot}}\"></span>\n        <div style=\"flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px\">\n          <span style=\"font-family: Michroma, sans-serif; font-size: 8px; line-height: 11px; letter-spacing: 1.5px; white-space: nowrap; color: #A9BBDB\">{{x.label}}</span>\n          <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 24px; line-height: 24px; color: #FFFFFF; display: inline-block; transform-origin: 0 50%; {{x.nowStyle}}\">{{x.now}}</span>\n        </div>\n        <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 16px; color: #7FE9F0; white-space: nowrap\">{{x.next}}</span>\n      </div>\n    </sc-for>\n    <span style=\"font-size: 12px; font-weight: 700; text-align: center; color: #B9C7E0\">The lit numbers go up every level.</span>\n  </div>\n  <div style=\"position: absolute; left: 24px; top: 420px; width: 272px; box-sizing: border-box; padding: 12px 16px; border-radius: 16px; background: rgba(8,14,28,.6); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); border: 1px solid rgba(160,185,230,.26); display: flex; flex-direction: column; gap: 7px; animation: up .5s cubic-bezier(.2,1.2,.4,1) .28s both\">\n    <span style=\"font-family: Michroma, sans-serif; font-size: 9.5px; letter-spacing: 3px; color: #FFC440\">COMING UP</span>\n    <sc-for list=\"{{goals}}\" as=\"g\" hint-placeholder-count=\"3\"><div style=\"display: flex; align-items: baseline; gap: 10px\"><span style=\"font-family: 'Roboto Mono', monospace; font-weight: 700; font-size: 12.5px; color: #FFE07A; width: 54px; flex: none\">{{g.at}}</span><span style=\"font-size: 13px; font-weight: 800; color: #EEF2F8\">{{g.text}}</span></div></sc-for>\n  </div>\n\n  <!-- the plaque under the object -->\n  <div style=\"position: absolute; left: 502px; top: 612px; width: 300px; height: 30px; box-sizing: border-box; border-radius: 10px; background: rgba(6,10,20,.82); border: 1.5px solid rgba(255,196,64,.55); display: flex; align-items: center; justify-content: center; gap: 10px; pointer-events: none\">\n    <span style=\"font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 2px; color: #FFE7A0; white-space: nowrap\">{{objLabel}}</span>\n    <span style=\"font-family: 'Roboto Mono', monospace; font-weight: 700; font-size: 11.5px; color: #C9D6EC; white-space: nowrap\">{{leftText}}</span>\n  </div>\n\n  <!-- pressing anywhere in the scene is a press -->\n  <div role=\"button\" aria-label=\"Press as the ring closes\" onMouseDown=\"{{press}}\" onTouchStart=\"{{press}}\" style=\"position: absolute; left: 306px; top: 130px; width: 668px; height: 476px; cursor: pointer\"></div>\n  <sc-if value=\"{{flash}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 532px; top: 377px; width: 240px; height: 240px; border-radius: 50%; border: 4px solid #FFFFFF; box-shadow: 0 0 50px #FFE07A, inset 0 0 30px #FFE07A; pointer-events: none; animation: ring .7s ease-out both\"></div>\n  </sc-if>\n  <sc-for list=\"{{comets}}\" as=\"c\" hint-placeholder-count=\"0\"><div style=\"{{c.style}}\"></div></sc-for>\n  <sc-for list=\"{{toasts}}\" as=\"w\" hint-placeholder-count=\"0\"><div style=\"{{w.style}}\">{{w.text}}</div></sc-for>\n  <sc-if value=\"{{dbgOn}}\" hint-placeholder-val=\"{{ false }}\"><div style=\"position: absolute; left: 330px; top: 140px; padding: 4px 10px; border-radius: 8px; background: #B00020; color: #fff; font: 700 12px monospace\">{{dbgText}}</div></sc-if>\n  <sc-if value=\"{{awayOn}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 452px; top: 150px; width: 400px; text-align: center; pointer-events: none; animation: up .3s ease-out both\"><span style=\"display: inline-block; padding: 7px 16px; border-radius: 10px; background: rgba(6,10,20,.85); border: 1.5px solid #FFC440; font-family: Michroma, sans-serif; font-size: 9.5px; letter-spacing: 2px; color: #FFE7A0\">{{awayText}}</span></div>\n  </sc-if>\n\n  <!-- right: the four trainings, the scale, and the press -->\n  <div style=\"position: absolute; left: 984px; top: 92px; width: 272px; display: flex; flex-direction: column; gap: 6px; animation: up .5s cubic-bezier(.2,1.2,.4,1) .3s both\">\n    <sc-for list=\"{{rack}}\" as=\"r\" hint-placeholder-count=\"4\">\n      <button class=\"card\" aria-label=\"{{r.aria}}\" onClick=\"{{r.pick}}\" style=\"{{r.style}}\">\n        <img src=\"{{r.icon}}\" alt=\"\" style=\"width: 42px; height: 40px; object-fit: contain; flex: none; {{r.iconStyle}}\">\n        <span style=\"flex: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-width: 0\">\n          <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 17px; line-height: 1; letter-spacing: .5px; white-space: nowrap; {{r.nameStyle}}\">{{r.name}}</span>\n          <span style=\"font-size: 11px; font-weight: 700; text-align: left; line-height: 1.15; color: #C9D6EC\">{{r.what}}</span>\n        </span>\n        <span style=\"display: flex; flex-direction: column; align-items: flex-end; gap: 2px\"><span style=\"font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1; white-space: nowrap; {{r.lvStyle}}\">{{r.lv}}</span><span style=\"font-size: 9.5px; font-weight: 900; white-space: nowrap; {{r.subStyle}}\">{{r.sub}}</span></span>\n      </button>\n    </sc-for>\n    <div style=\"margin-top: 2px; padding: 10px 10px 8px; border-radius: 14px; background: rgba(8,14,28,.66); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); border: 1px solid rgba(160,185,230,.26); display: flex; flex-direction: column; gap: 6px\">\n      <span style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2px; color: #FFC440; white-space: nowrap\">{{scaleTitle}}</span>\n      <div style=\"display: flex; gap: 4px\">\n        <sc-for list=\"{{scale}}\" as=\"f\" hint-placeholder-count=\"5\">\n          <div style=\"{{f.box}}\">\n            <img src=\"{{f.thumb}}\" alt=\"\" style=\"width: 42px; height: 42px; object-fit: contain; {{f.thumbStyle}}\">\n            <span style=\"font-size: 8px; font-weight: 900; letter-spacing: .2px; {{f.nameStyle}}\">{{f.name}}</span>\n            <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 12px; line-height: 1; {{f.lvStyle}}\">{{f.lv}}</span>\n          </div>\n        </sc-for>\n      </div>\n    </div>\n    <div style=\"margin-top: 2px; display: flex; align-items: center; gap: 10px\">\n      <button class=\"buy\" aria-label=\"Press as the ring closes for a perfect hit\" onMouseDown=\"{{press}}\" onTouchStart=\"{{press}}\" style=\"flex: 1; height: 62px; border-radius: 14px; border: 3px solid #4A2C04; background: linear-gradient(180deg, #FFE7A0, #FFC93F 48%, #F0A21E); display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.05; {{btnGlow}}\">\n        <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 26px; letter-spacing: 1.5px; color: #2A1406\">{{verb}}</span>\n        <span style=\"font-size: 10.5px; font-weight: 800; color: #5A3A08\">as the ring closes</span>\n      </button>\n      <div style=\"width: 92px; padding: 6px 0; border-radius: 12px; background: rgba(8,14,28,.66); border: 1px solid rgba(160,185,230,.26); display: flex; flex-direction: column; align-items: center; gap: 1px; line-height: 1.05\">\n        <span style=\"font-family: Michroma, sans-serif; font-size: 7px; letter-spacing: 1.5px; color: #A9BBDB\">EACH HIT IS</span>\n        <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 24px; {{streakStyle}}\">×{{streakText}}</span>\n        <span style=\"font-size: 9.5px; font-weight: 800; color: #B9C7E0; white-space: nowrap\">{{streakNote}}</span>\n      </div>\n    </div>\n  </div>\n\n</div>", "props": {"sound": true, "unlockKing": false}, make: function () { return (class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    var self = this, i;
    // rendered art: per object a sheet of six crack stages (3x2), a sheet of the shatter (4x3) and a thumbnail
    this.A = {
 "icons": {
  "body": "assets/35f1b489fa76803b2e06561f5cf93ca6.png",
  "armor": "assets/c1043cdd3ef52d05a2aca53221206b41.png",
  "sight": "assets/a9122eb6680d32306fc3f15dbf223913.png",
  "king": "assets/d47cb88df8368fb91966198c790c3ee2.png"
 },
 "props": {
  "ball": "assets/682a863bcf28221fd04aa3b4c3a46987.png",
  "bullet": "assets/18368507ceebb87c327473ba4e20941a.png",
  "soldier": "assets/beae0bfd90c2711c22615939535449f4.png",
  "captain": "assets/900a5998c767b1f2684d22824c941319.png",
  "blind": "assets/23c5633858cbffeeb516e405bcdf5174.png"
 },
 "obj": {
  "boulder": {
   "s": "assets/b5c8a8d4ce1991f7be77b97754c28050.webp",
   "b": "assets/8767ae7942c21dfc17ba1bbe43e03e76.webp",
   "t": "assets/6315c5219dc5468a7ccd4996eb17e610.png"
  },
  "plate": {
   "s": "assets/ba173c16e202b9abd72eed34f2409c26.webp",
   "b": "assets/4d60efb796ac0910c5ab107e1791dc60.webp",
   "t": "assets/0fb6dcf25c76bbf38c462c9b43ef5ef8.png"
  },
  "shield": {
   "s": "assets/be3a2e1e39067b91aabe02d63fe794c1.webp",
   "b": "assets/88a190b6a8c9739cf1dee6d8172260f4.webp",
   "t": "assets/02b352d844b04e8436e0b209cab9ba98.png"
  },
  "mountain": {
   "s": "assets/6ae07c6c5c0e1d7f8d46267a1e4ef52e.webp",
   "b": "assets/468c49397087b708e8cacce78d1e22dc.webp",
   "t": "assets/1c0d9f7a5aa389eb67e620e934ef4bcf.png"
  },
  "post": {
   "s": "assets/0d61f92c7f42a09fcf015ae436db021d.webp",
   "b": "assets/a1dc652c29b0b22a484f40d74e24555e.webp",
   "t": "assets/5e787613c5203b185bdd4ca42c26f0f3.png"
  },
  "pillar": {
   "s": "assets/5bc66c032bddfddec35c001ad989d947.webp",
   "b": "assets/b5fe7b00502fd9d21bea995f4d4598cc.webp",
   "t": "assets/64f76a5d7e01feb76f9460c389b344bb.png"
  },
  "meteor": {
   "s": "assets/fbadbae8f67b33d865133fc5310a187e.webp",
   "b": "assets/5e5f42fc02263cbd821a86ba607d4d87.webp",
   "t": "assets/ab453743fbbd51ed464b0469d512fda0.png"
  }
 }
};
    this.mx = 0; this.my = 0; this.sx = 0; this.sy = 0; this.seq = 0; this.toastList = []; this.cometList = [];
    this.hit = 1240; this.hp = 18400; this.crit = 27; this.dodge = 18;
    this.shown = { hit: 1240, hp: 18400, crit: 27, dodge: 18 }; this.revealAt = 0; this.rowPop = [0, 0, 0, 0];
    this.phase = 0; this.streak = 0; this.prevStreak = 0; this.used = false; this.good = false; this.pulse = 0; this.pop = 0;
    this.lastHit = -9999; this.lastPlain = false; this.lastPress = -9999; this.lastPerfect = false; this.shakeAmp = 0; this.freeze = 0; this.n = 0;
    this.dbg = false; this.dbgName = '';
    this.away = 6; this.boomAt = -9999; this.boomKind = null; this.landed = true; this.landAt = -9999; this.flashAt = -9999; this.lnExtra = 0; this.lnShown = 0;
    // id, name, plain name, what it raises, colour, icon, level, hits done, verb, and what you face by level: [level, art, words, short label]
    this.list = [
      { id: 'phy', name: 'BODY', plain: 'STRENGTH', what: 'Hit harder, more health', c: '#FFC440', icon: this.A.icons.body, level: 19, reps: 3, scene: 'break', verb: 'HIT!', ln: 0.0344, open: true, scale: 'WHAT YOUR PUNCH BREAKS', goal: 'Break ',
        feats: [[0, 'post', 'a wooden training post', 'POST'], [10, 'boulder', 'a boulder', 'BOULDER'], [20, 'pillar', 'a stone pillar', 'PILLAR'], [35, 'meteor', 'a fallen meteorite', 'METEORITE'], [50, 'mountain', 'a mountain peak', 'MOUNTAIN']] },
      { id: 'arm', name: 'ARMOR HAKI', plain: 'HARDENED FISTS', what: 'Hit much harder, crit more', c: '#B98CFF', icon: this.A.icons.armor, level: 11, reps: 4, scene: 'break', verb: 'STRIKE!', ln: 0.0291, open: true, scale: 'WHAT YOUR BLACK FIST BREAKS', goal: 'Break ',
        feats: [[0, 'plate', 'an iron plate', 'IRON'], [15, 'shield', 'a steel shield', 'STEEL'], [30, 'seastone', 'a block of sea-stone', 'SEA-STONE'], [45, 'diamond', 'a diamond', 'DIAMOND']] },
      { id: 'obs', name: 'SIGHT HAKI', plain: 'SEEING IT COMING', what: 'More enemy hits miss you', c: '#35D6E0', icon: this.A.icons.sight, level: 10, reps: 2, scene: 'sight', verb: 'DODGE!', ln: 0, open: true, scale: 'WHAT YOU CAN DODGE', goal: 'Dodge ',
        feats: [[0, 'ball', 'a cannonball', 'CANNONBALL'], [15, 'blind', 'with your eyes shut', 'EYES SHUT'], [30, 'bullet', 'a bullet', 'BULLET']] },
      { id: 'con', name: "KING'S HAKI", plain: 'THE WILL OF A KING', what: 'Big hit and health', c: '#FF5247', icon: this.A.icons.king, level: 0, reps: 0, scene: 'king', verb: 'ROAR!', ln: 0.0721, open: false, lock: 'Opens at Body 25', scale: 'WHO DROPS WHEN YOU LOOK', goal: 'Drop ',
        feats: [[0, 'soldier', 'weak enemies', 'SOLDIERS'], [10, 'captain', 'strong enemies', 'CAPTAINS']] }
    ];
    this.sel = 'phy'; this.pick = {};
    this.list.forEach(function (g) {
      self.pick[g.id] = function () {
        if (!g.open) { self.say(652, 300, g.lock, '#FF9A9D', 24); self.blip(120, 0.18, 'square', 0.05); self.forceUpdate(); return; }
        if (self.sel === g.id) return;
        self.sel = g.id; self.streak = 0; self.phase = 0; self.used = false; self.good = false; self.boomKind = null; self.boomAt = -9999; self.landed = true; self.lastHit = -9999; self.lastPlain = false; self.away = 0;
        self.blip(260, 0.2, 'triangle', 0.06); self.blip(390, 0.25, 'sine', 0.04); self.forceUpdate();
      };
    });
    // dust drifting in the moonbeam
    var seed = 9, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    this.motes = [];
    for (i = 0; i < 26; i++) { var u = rnd(), d = (1.5 + rnd() * 2.5).toFixed(1); this.motes.push({ style: 'position:absolute;left:' + Math.round(1010 - u * 400 + (rnd() - 0.5) * 150) + 'px;top:' + Math.round(40 + u * 480 + (rnd() - 0.5) * 60) + 'px;width:' + d + 'px;height:' + d + 'px;border-radius:50%;background:#DDEBFF;box-shadow:0 0 6px #BFD8FF;--o:' + (0.25 + rnd() * 0.55).toFixed(2) + ';opacity:0;animation:mote ' + (7 + rnd() * 8).toFixed(1) + 's linear ' + (-rnd() * 12).toFixed(1) + 's infinite' }); }
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 4 ? '#FFC440' : '#A8B8D2') }; });
    this.onMove = function (e) { var r = e.currentTarget.getBoundingClientRect(); self.mx = ((e.clientX - r.left) / r.width - 0.5) * 2; self.my = ((e.clientY - r.top) / r.height - 0.5) * 2; };
    this.onPress = function (e) { if (e && e.preventDefault) e.preventDefault(); self.pressNow(); };
  }
  now() { return performance.now() - (this.t0 || performance.now()); }
  cur() { var s = this.sel; return this.list.filter(function (g) { return g.id === s; })[0]; }
  need(g) { return 10 + Math.floor(g.level / 10) * 2; }
  feat(g) { var f = g.feats[0]; g.feats.forEach(function (x) { if (g.level >= x[0]) f = x; }); return f; }
  art(kind) { return this.A.obj[kind] || this.A.obj.boulder; }
  big(x) { return x >= 1000 ? Math.round(x).toLocaleString('en-US') : x % 1 ? x.toFixed(1) : String(x); }
  // a press as the ring closes is a perfect one: it counts double, and a run of them climbs to 2.75 (the game's active bonus)
  worth() { return this.streak > 0 ? 1.75 + 0.25 * this.streak : 1; }
  say(x, y, text, color, size) { this.toastList.push({ id: ++this.seq, x: x, y: y, text: text, color: color || '#FFE07A', size: size || 30, t: this.now() }); }
  blip(freq, dur, type, vol) {
    var S = window.SND || function () {}, sc = this.cur ? this.cur().scene : 'break';
    if (type === 'square' && freq > 100) return S('deny');                      // locked, or pressed too early
    if (type === 'square' || type === 'sawtooth' || freq === 1175 || freq === 1568) return;      // the old beeps' extra layers
    if (type === 'triangle' && dur === 0.16) {                                  // a perfect one: a touch higher for each in a row
      if (sc === 'break') return S('hitp', 1, 0.94 + (freq - 660) / 70 * 0.05);
      S(sc === 'sight' ? 'iris' : 'roar', 0.9, sc === 'sight' ? 1.6 : 1.08); return S('plink', 0.8, 1.3023); }
    if (freq === 180) return sc === 'break' ? S('hit', 1, 0.96 + Math.random() * 0.08) : S(sc === 'sight' ? 'iris' : 'roar', 0.7, sc === 'sight' ? 1.4 : 0.95);
    if (freq === 784) { S('shatter'); return S('levelup', 0.9, 1.1225); }       // level up: it breaks, and the fanfare (tuned to D)
    if (freq === 70) return S('stamp', 1.1, 0.8);                               // the next thing lands
    if (freq === 1320) return S('plink', 0.9, 1.3023);                          // the numbers it raised pop
    return S('tap');
    if (this.props.sound === false) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      this.ac = this.ac || new AC();
      var o = this.ac.createOscillator(), g = this.ac.createGain(), n = this.ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(freq, n);
      g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
      o.connect(g); g.connect(this.ac.destination); o.start(n); o.stop(n + dur);
    } catch (err) {}
  }
  pressNow() {
    var t = this.now(), g = this.cur();
    if (t - this.lastPress < 120) return;
    this.lastPress = t;
    if (this.phase < 0.1 && this.lastPlain && t - this.lastHit < 280) {
      // a hair late still counts for the hit that just landed
      this.lastPlain = false; this.lastPerfect = true; this.streak = Math.min(4, this.prevStreak + 1); this.pulse = 1; this.shakeAmp = 9;
      this.say(652, 330, this.streak > 1 ? 'PERFECT ×' + this.worth().toFixed(2) : 'PERFECT!', '#FFFFFF', 30); this.blip(660 + this.streak * 70, 0.16, 'triangle', 0.08);
      this.addReps(g, this.worth() - 1); return;
    }
    if (this.used) return;
    this.used = true;
    if (this.phase >= 0.76) { this.good = true; this.pulse = 0.5; }
    else { this.streak = 0; this.say(652, 330, 'TOO EARLY', '#B9C7E0', 22); this.blip(160, 0.14, 'square', 0.04); }
  }
  // the ring has closed: one hit lands, pressed or not
  strike() {
    var g = this.cur(), t = this.now(), perfect = this.good;
    this.prevStreak = this.streak; this.streak = perfect ? Math.min(4, this.streak + 1) : 0;
    var w = perfect ? this.worth() : 1;
    this.lastHit = t; this.lastPlain = !perfect; this.lastPerfect = perfect; this.good = false; this.used = false; this.n++;
    this.shakeAmp = perfect ? 10 : 5;
    if (perfect) { this.pulse = 1; this.freeze = t + 80; }
    if (g.scene === 'break') this.say(700 + (this.n * 53) % 60, 372, this.big(this.hit * w) + (perfect ? '!' : ''), perfect ? '#FFFFFF' : '#FFE07A', perfect ? 40 : 30);
    else if (g.scene === 'sight') this.say(652, 392, perfect ? 'PERFECT DODGE' : 'MISSED YOU', perfect ? '#FFFFFF' : '#8CF1F7', perfect ? 36 : 28);
    else this.say(652, 372, perfect ? 'PERFECT ROAR' : 'ROAR!', perfect ? '#FFFFFF' : '#FFB3AD', perfect ? 38 : 30);
    if (perfect && this.streak > 1) this.say(652, 326, '×' + w.toFixed(2), '#FFE07A', 24);
    this.blip(perfect ? 660 + this.streak * 70 : 180, perfect ? 0.16 : 0.09, perfect ? 'triangle' : 'sine', perfect ? 0.08 : 0.05); this.blip(90, 0.12, 'square', 0.04);
    this.addReps(g, w);
    if (this.away > 0) this.away--;
  }
  addReps(g, n) { g.reps += n; while (g.reps >= this.need(g)) { g.reps -= this.need(g); this.levelUp(g); } }
  rows(g) { return [g.id !== 'obs', g.id === 'phy' || g.id === 'con', g.id === 'arm', g.id === 'obs']; }
  levelUp(g) {
    var t = this.now(), before = this.feat(g), self = this;
    g.level++; this.pop = 1; this.flashAt = t; this.lnExtra += g.ln; this.shakeAmp = 16; this.freeze = t + 130;
    if (g.id === 'phy') { this.hit *= 1.04; this.hp *= 1.03; var k = this.list[3]; if (g.level >= 25 && !k.open) { k.open = true; this.say(652, 200, "KING'S HAKI UNLOCKED", '#E4D0FF', 28); } }
    if (g.id === 'arm') { this.hit *= 1.06; this.crit += 0.5; }
    if (g.id === 'obs') this.dodge += 1;
    if (g.id === 'con') { this.hit *= 1.10; this.hp *= 1.05; }
    this.revealAt = t + 620; this.boomAt = t; this.boomKind = before[1]; this.landed = false;
    // the pieces fly into the numbers they raise
    this.rows(g).forEach(function (on, j) { if (on) for (var q = 0; q < 4; q++) self.cometList.push({ id: ++self.seq, j: j, q: q, t0: t + 60 + q * 70 }); });
    this.say(652, 412, 'LEVEL ' + g.level, '#FFFFFF', 50);
    var after = this.feat(g);
    if (after !== before) this.say(652, 250, 'NEW: ' + after[3], '#7BF0A4', 32);
    this.blip(784, 0.35, 'triangle', 0.07); this.blip(1175, 0.45, 'triangle', 0.06); this.blip(1568, 0.5, 'sine', 0.05); this.blip(70, 0.3, 'sawtooth', 0.06);
  }
  componentDidMount() {
    this.setup();
    var self = this; this.t0 = performance.now(); this.last = 0;
    // fetch and decode every sheet up front, so a new object or a burst never shows late
    this.pre = [];
    if (typeof Image !== 'undefined') Object.keys(this.A.obj).forEach(function (kind) { ['s', 'b'].forEach(function (q) { var im = new Image(); im.src = self.A.obj[kind][q]; if (im.decode) im.decode().catch(function () {}); self.pre.push(im); }); });
    this.iv = setInterval(function () {
      var t = self.now(), dt = Math.min(0.1, (t - self.last) / 1000), j; self.last = t;
      self.sx += (self.mx - self.sx) * 0.1; self.sy += (self.my - self.sy) * 0.1; self.pop *= 0.9; self.pulse *= 0.88; self.shakeAmp *= 0.84;
      for (j = 0; j < 4; j++) self.rowPop[j] *= 0.88;
      if (self.dbg) { self.debugPose(t); self.setState({ t: t }); return; }
      // the hits you earned while away play out fast when the page opens
      if (t >= self.freeze) self.phase += dt / 1.7 * (self.away > 0 ? 5.5 : 1);
      if (self.phase >= 1) { self.phase -= 1; self.strike(); }
      // the next object lands 0.85 s after the old one burst
      if (!self.landed && t - self.boomAt >= 850) { self.landed = true; self.landAt = t; self.shakeAmp = Math.max(self.shakeAmp, 8); self.blip(70, 0.25, 'sine', 0.09); }
      if (self.revealAt && t >= self.revealAt) { self.revealAt = 0; self.shown = { hit: self.hit, hp: self.hp, crit: self.crit, dodge: self.dodge }; self.rows(self.cur()).forEach(function (on, q) { if (on) self.rowPop[q] = 1; }); self.blip(1320, 0.12, 'sine', 0.05); }
      self.toastList = self.toastList.filter(function (b) { return t - b.t < 1100; });
      self.cometList = self.cometList.filter(function (c) { return t - c.t0 < 620; });
      self.setState({ t: t });
    }, 33);
  }
  // for looking at single moments: holds the page in one state for 2.5 s at a time (only in the debug build)
  debugPose(t) {
    var names = ['comet', 'impact', 'cracked', 'perfect', 'boom early', 'boom late', 'falling', 'landed'], k = Math.floor(t / 2500) % names.length, g = this.cur(), u = (t % 2500) / 2500;
    this.dbgName = names[k]; this.away = 0; this.boomKind = null; this.landed = true; this.landAt = -9999; this.lastHit = -9999; this.shakeAmp = 0; this.streak = 0; g.reps = 6; this.phase = 0.4;
    if (k === 0) this.phase = 0.975;
    if (k === 1) { this.lastHit = t - 45; this.phase = 0.03; this.shakeAmp = 5; }
    if (k === 2) { g.reps = this.need(g) * 0.97; this.phase = 0.8; }
    if (k === 3) { g.reps = this.need(g) * 0.6; this.streak = 4; this.lastHit = t - 60; this.phase = 0.04; this.shakeAmp = 10; this.pulse = 1; }
    if (k === 4) { this.boomKind = this.feat(g)[1]; this.boomAt = t - 150; this.landed = false; g.reps = 0; }
    if (k === 5) { this.boomKind = this.feat(g)[1]; this.boomAt = t - 400; this.landed = false; g.reps = 0; }
    if (k === 6) { this.boomKind = this.feat(g)[1]; this.boomAt = t - 760; this.landed = false; g.reps = 0; }
    if (k === 7) { this.boomKind = this.feat(g)[1]; this.boomAt = t - 900; this.landAt = t - 90; g.reps = 0; this.shakeAmp = 6; }
  }
  componentWillUnmount() { clearInterval(this.iv); }
  renderVals() {
    this.setup();
    if (this.props.unlockKing && !this.list[3].open) this.list[3].open = true;
    var self = this, st = this.state || {}, t = st.t || 0, g = this.cur(), ph = this.phase, i;
    var f = this.feat(g), need = this.need(g), since = (t - this.lastHit) / 1000, big = function (x) { return self.big(x); };
    var px = function (v) { return v.toFixed(1) + 'px'; }, clamp = function (v) { return Math.max(0, Math.min(1, v)); }, smooth = function (v) { v = clamp(v); return v * v * (3 - 2 * v); };
    var inWin = ph >= 0.76, done = Math.floor(g.reps + 0.001), left = Math.max(1, Math.ceil(need - g.reps - 0.001));
    // the stage: the object stands on the carved circle in the floor
    var OX = 652, FY = 585, W = 320, OY = FY - 86, RX = 236, RY = 32;
    var ell = function (rx, ry) { return 'left:' + px(OX - rx) + ';top:' + px(FY - ry) + ';width:' + px(2 * rx) + ';height:' + px(2 * ry) + ';box-sizing:border-box;border-radius:50%'; };
    // ---- the ring on the floor: one mark per hit; a second ring closes in to time the press ----
    var ticks = [];
    for (i = 0; i < need; i++) {
      var a = (i + 0.5) / need * 6.2832, depth = (1 - Math.cos(a)) / 2, sc = 0.72 + 0.5 * depth, lit = i < done, fresh = i === done - 1 && since < 0.25;
      var tw = 20 * sc, th = 7 * sc, ang = Math.atan2(RY * Math.sin(a), RX * Math.cos(a)) * 57.296;
      ticks.push({ style: 'position:absolute;left:' + px(OX + RX * Math.sin(a) - tw / 2) + ';top:' + px(FY - RY * Math.cos(a) - th / 2) + ';width:' + px(tw) + ';height:' + px(th) + ';border-radius:4px;transform:rotate(' + ang.toFixed(1) + 'deg)' + (fresh ? ' scale(' + (1.9 - 3.6 * since).toFixed(2) + ')' : '') + ';background:' + (fresh ? '#FFFFFF' : lit ? g.c : 'rgba(190,210,245,.3)') + (lit ? ';box-shadow:0 0 ' + (8 + 6 * depth).toFixed(0) + 'px ' + g.c + ',0 0 ' + (18 + 10 * depth).toFixed(0) + 'px ' + g.c + '88' : '') });
    }
    var rTarget = 122, ra = rTarget + (RX - rTarget) * Math.pow(1 - ph, 1.15), k = RY / RX;
    var approach = ell(ra, ra * k) + ';border:' + (inWin ? '4px solid #FFFFFF' : '2.5px solid #FFE7A0') + ';opacity:' + (0.2 + 0.8 * ph).toFixed(2) + (inWin ? ';box-shadow:0 0 18px #FFE07A,inset 0 0 12px #FFE07A' : '');
    var aim = ell(rTarget, rTarget * k) + ';border:2px dashed ' + (inWin ? '#FFE07A' : 'rgba(255,255,255,.34)');
    // ---- the object: crack stages cross-fade as damage grows; on a level it bursts and the next one drops in ----
    var tb = (t - this.boomAt) / 1000, isBoom = !!this.boomKind && tb < 0.6, waiting = !!this.boomKind && tb < 0.55, sinceLand = (t - this.landAt) / 1000;
    var A = this.art(f[1]), dmg = Math.min(1, g.reps / need), stage = dmg * 5, si = Math.min(4, Math.floor(stage)), frac = stage - si;
    var fall = !this.landed && !waiting ? clamp((tb - 0.55) / 0.3) : 1, dropY = -340 * (1 - fall * fall);
    var hitK = since < 0.6 ? Math.exp(-since * 11) : 0, landK = sinceLand < 0.6 ? Math.exp(-sinceLand * 9) : 0, bob = Math.sin(t / 900) * 2.5;
    var sqx = 1 + 0.05 * hitK + 0.09 * landK, sqy = 1 - 0.04 * hitK - 0.1 * landK, bright = 1 + 0.55 * (since < 0.3 ? Math.exp(-since * 18) : 0);
    var box = function (alpha) { return 'left:' + px(OX - W / 2 + 9 * hitK) + ';top:' + px(OY - W / 2 + bob + dropY) + ';width:' + W + 'px;height:' + W + 'px;transform-origin:50% 77%;transform:scale(' + sqx.toFixed(3) + ',' + sqy.toFixed(3) + ');opacity:' + alpha.toFixed(2) + ';filter:brightness(' + bright.toFixed(2) + ')'; };
    var frame = function (n) { return 'left:' + (-(n % 3) * W) + 'px;top:' + (-Math.floor(n / 3) * W) + 'px;width:' + (3 * W) + 'px;height:' + (2 * W) + 'px'; };
    var brk = g.scene === 'break';
    var objA = waiting || !brk ? 'display:none' : box(Math.min(1, fall * 4)), objB = waiting || frac < 0.02 || !brk ? 'display:none' : box(frac * Math.min(1, fall * 4));
    var WB = W * 2.5, bf = Math.min(11, Math.floor(tb / 0.05)), BA = this.art(this.boomKind || f[1]);
    if (!isBoom) bf = 11;
    var boom = !brk ? 'display:none' : 'left:' + px(OX - WB / 2) + ';top:' + px(OY - WB / 2) + ';width:' + WB + 'px;height:' + WB + 'px;pointer-events:none;opacity:' + (isBoom ? 1 : 0.01);
    var imgBoom = 'left:' + (-(bf % 4) * WB) + 'px;top:' + (-Math.floor(bf / 4) * WB) + 'px;width:' + (4 * WB) + 'px;height:' + (3 * WB) + 'px';
    var glowA = waiting || !brk ? 0 : 0.12 + 0.5 * dmg + 0.5 * hitK, heat = g.id === 'arm' ? '185,120,255' : '255,150,40';
    var backGlow = 'left:' + (OX - 230) + 'px;top:' + (OY - 200) + 'px;width:460px;height:380px;border-radius:50%;background:radial-gradient(closest-side,rgba(150,195,255,' + (waiting || !brk ? 0.08 : 0.3).toFixed(2) + '),rgba(150,195,255,0));mix-blend-mode:screen';
    var ringLine = g.scene === 'break' ? ell(RX, RY) + ';border:2px solid ' + g.c + '55;box-shadow:0 0 14px ' + g.c + '66,inset 0 0 14px ' + g.c + '44' : 'display:none';
    var floorGlow = 'left:' + (OX - 190) + 'px;top:' + (FY - 30) + 'px;width:380px;height:60px;border-radius:50%;background:radial-gradient(closest-side,rgba(' + heat + ',' + Math.min(0.9, glowA).toFixed(2) + '),rgba(' + heat + ',0));mix-blend-mode:screen';
    var shadow = waiting || !brk ? 'display:none' : 'left:' + px(OX - 125 * (0.4 + 0.6 * fall)) + ';top:' + (FY - 17) + 'px;width:' + px(250 * (0.4 + 0.6 * fall)) + ';height:34px;border-radius:50%;background:radial-gradient(closest-side,rgba(2,5,12,' + (0.7 * fall).toFixed(2) + '),rgba(2,5,12,0))';
    var dustT = sinceLand < 0.55 ? sinceLand / 0.55 : since < 0.45 ? since / 0.45 : -1, dustBig = sinceLand < 0.55;
    var dust = dustT < 0 ? 'display:none' : ell((dustBig ? 130 : 110) + (dustBig ? 200 : 120) * dustT, ((dustBig ? 130 : 110) + (dustBig ? 200 : 120) * dustT) * k) + ';border:' + (dustBig ? 5 : 3) + 'px solid rgba(215,228,255,' + ((dustBig ? 0.7 : 0.45) * (1 - dustT)).toFixed(2) + ');box-shadow:0 0 14px rgba(200,220,255,' + (0.5 * (1 - dustT)).toFixed(2) + ')';
    var featText = '', objLabel = '', leftText = '';
    // ---- your hit: a streak of force from where you stand, into the object ----
    var P0 = [470, 790], P1 = [OX - 66, OY + 16], cu = ph >= 0.95 ? (ph - 0.95) / 0.05 : since < 0.1 ? 1 : -1, hot = g.c;
    var comet = 'display:none';
    if (cu >= 0 && !waiting && brk) { var hx = P0[0] + (P1[0] - P0[0]) * cu, hy = P0[1] + (P1[1] - P0[1]) * cu, L = 300; comet = 'left:' + px(hx - L) + ';top:' + px(hy - 9) + ';width:' + L + 'px;height:18px;clip-path:polygon(0 50%,78% 0,100% 18%,100% 82%,78% 100%);transform-origin:100% 50%;transform:rotate(' + (Math.atan2(P1[1] - P0[1], P1[0] - P0[0]) * 57.296).toFixed(1) + 'deg);background:linear-gradient(90deg,rgba(255,255,255,0),' + hot + ' 55%,#FFFFFF 92%);filter:drop-shadow(0 0 10px ' + hot + ');opacity:' + (ph >= 0.95 ? 1 : 1 - since / 0.1).toFixed(2); }
    var impact = since < 0.22 && !waiting && brk ? 'left:' + (P1[0] - 80) + 'px;top:' + (P1[1] - 80) + 'px;width:160px;height:160px;border-radius:50%;background:radial-gradient(closest-side,#FFFFFF,' + hot + ' 42%,rgba(0,0,0,0) 72%);mix-blend-mode:screen;opacity:' + (1 - since / 0.22).toFixed(2) + ';transform:scale(' + (0.5 + since * 5.5).toFixed(2) + ')' : 'display:none';
    var sparks = [];
    if (since < 0.45 && !waiting && brk) for (i = 0; i < 12; i++) { var sa = -1.1 + (i - 5.5) * 0.26 + ((this.n * 7 + i * 3) % 5 - 2) * 0.07, sv = 220 + (this.n * 31 + i * 47) % 300, sxp = P1[0] + Math.cos(sa) * sv * since, syp = P1[1] + Math.sin(sa) * sv * since + 500 * since * since, sl = 16 - 22 * since; if (sl > 2) sparks.push({ style: 'position:absolute;left:' + px(sxp) + ';top:' + px(syp) + ';width:' + px(sl) + ';height:3px;border-radius:2px;background:' + (i % 3 ? '#FFE9B0' : hot) + ';box-shadow:0 0 8px ' + hot + ';transform:rotate(' + (Math.atan2(Math.sin(sa) * sv + 1000 * since, Math.cos(sa) * sv) * 57.296).toFixed(0) + 'deg);opacity:' + (1 - since / 0.45).toFixed(2) }); }
    // ---- Sight Haki: a ball flies at you. The line on the floor is how far you see; past it the ball shows its path ----
    var none = 'display:none', dark = none, sightLine = none, sightTag = none, sightText = '', ballShadow = none, ballPath = none, ballHalo = none, ballStyle = none, ballSrc = this.A.props.ball, swoosh = none, camX = 0, camR = 0;
    if (g.scene === 'sight') {
      var passOf = function (n) { return n % 2 ? 1 : -1; }, driftOf = function (n) { return ((n * 73) % 11) / 5 - 1; };
      var pass = passOf(this.n), pass0 = passOf(this.n - 1), blind = g.level >= 15, bullet = g.level >= 30, s0 = 12, s1 = bullet ? 250 : 330;
      var sizeAt = function (p) { return s0 / (1 - p * (1 - s0 / s1)); }, wAt = function (p) { return (sizeAt(p) - s0) / (s1 - s0); }, floorAt = function (p) { return 548 + 150 * Math.pow(wAt(p), 0.7); };
      var Fx = 652 + driftOf(this.n) * 110, Fy = 322, Nx = 652 + pass * 46, Ny = 478, bs = sizeAt(ph), bw = wAt(ph), bx = Fx + (Nx - Fx) * bw, by = Fy + (Ny - Fy) * bw;
      var sightFrac = Math.min(0.9, 0.3 + 0.02 * g.level), seeAt = 1 - sightFrac, seen = ph >= seeAt, ySee = floorAt(seeAt), justSeen = seen ? clamp((ph - seeAt) / 0.08) : 0;
      if (blind) dark = 'background:rgba(2,4,10,.84)';
      if (seen && ph < seeAt + 0.3) { sightTag = 'left:' + px(bx - 140) + ';top:' + px(by - bs * 0.64 - 34) + ';width:280px;text-align:center;font-family:Luckiest Guy,cursive;font-size:20px;letter-spacing:1px;color:#8CF1F7;-webkit-text-stroke:3px #04121A;paint-order:stroke fill;opacity:' + (1 - clamp((ph - seeAt - 0.2) / 0.1)).toFixed(2) + ';transform:scale(' + (1.5 - 0.5 * justSeen).toFixed(2) + ')'; sightText = 'SEEN AT ' + (g.level + 2) + ' M'; }
      ballSrc = bullet ? this.A.props.bullet : this.A.props.ball;
      ballShadow = 'left:' + px(bx - bs * 0.5) + ';top:' + px(floorAt(ph) - bs * 0.09) + ';width:' + px(bs) + ';height:' + px(bs * 0.18) + ';border-radius:50%;background:radial-gradient(closest-side,rgba(2,5,12,.6),rgba(2,5,12,0))';
      ballStyle = 'left:' + px(bx - bs / 2) + ';top:' + px(by - bs / 2) + ';width:' + px(bs) + ';height:' + px(bs) + ';' + (seen ? 'filter:' + (blind ? 'brightness(.35) ' : '') + 'drop-shadow(0 0 ' + (4 + bs * 0.06).toFixed(0) + 'px ' + g.c + ')' : 'opacity:' + (blind ? 0 : 0.3) + ';filter:blur(1.5px) brightness(.55)');
      if (seen) {
        var hs = bs * 1.28 + 14 * (1 - justSeen); ballHalo = 'left:' + px(bx - hs / 2) + ';top:' + px(by - hs / 2) + ';width:' + px(hs) + ';height:' + px(hs) + ';box-sizing:border-box;border-radius:50%;border:2.5px solid ' + g.c + ';box-shadow:0 0 12px ' + g.c + ',inset 0 0 12px ' + g.c + '88';
        var Ex = 652 + pass * 300, Ey = 760, plen = Math.sqrt((Ex - bx) * (Ex - bx) + (Ey - by) * (Ey - by)); ballPath = 'left:' + px(bx) + ';top:' + px(by - 1.5) + ';width:' + px(plen) + ';height:3px;transform-origin:0 50%;transform:rotate(' + (Math.atan2(Ey - by, Ex - bx) * 57.296).toFixed(1) + 'deg);background:repeating-linear-gradient(90deg,' + g.c + ' 0 10px,rgba(0,0,0,0) 10px 18px);opacity:.85;filter:drop-shadow(0 0 5px ' + g.c + ')';
      }
      // it missed: the ball tears past on one side, and you have leaned to the other
      if (since < 0.26 && this.n > 0) { var u2 = since / 0.26, px0 = 652 + pass0 * 46, zx = px0 + pass0 * 520 * u2, zy = 478 + 300 * u2, zs = s1 * (1 + 1.2 * u2); ballStyle = 'left:' + px(zx - zs / 2) + ';top:' + px(zy - zs / 2) + ';width:' + px(zs) + ';height:' + px(zs) + ';opacity:' + (1 - u2).toFixed(2) + ';filter:blur(' + (3 + 9 * u2).toFixed(0) + 'px)'; ballHalo = none; ballPath = none; ballShadow = none; swoosh = 'left:' + px(652 + pass0 * 330 - 90) + ';top:150px;width:180px;height:470px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(210,245,255,.55),rgba(255,255,255,0));filter:blur(10px);transform:skewX(' + (-pass0 * 14) + 'deg);opacity:' + (1 - u2).toFixed(2); }
      var lean = smooth((ph - 0.84) / 0.16) * 0.22, back = since < 0.1 ? since / 0.1 : since < 0.6 ? 1 - smooth((since - 0.1) / 0.5) : 0;
      camX = pass * 90 * lean + pass0 * 90 * back * (this.n > 0 ? 1 : 0); camR = -pass0 * 2.2 * back * (this.n > 0 ? 1 : 0) - pass * 0.6 * lean;
      featText = bullet ? 'You dodge a bullet' : blind ? 'You dodge with your eyes shut' : 'You see a hit coming from ' + (g.level + 2) + ' metres away';
      objLabel = (bullet ? 'BULLET · ' : 'CANNONBALL · ') + (60 + g.level * 6) + ' KM/H'; leftText = left + (left === 1 ? ' dodge' : ' dodges') + ' to the next level';
    }
    // ---- King's Haki: a squad faces you; they drop, nearest first, as your roar spreads ----
    var crowd = [], roarRing = none, boltStyle = none;
    if (g.scene === 'king') {
      var spots = [[462, 562, 0.74], [590, 556, 0.74], [716, 556, 0.74], [842, 562, 0.74], [520, 592, 0.93], [652, 586, 0.93], [784, 592, 0.93], [584, 630, 1.14], [722, 630, 1.14]], order = [7, 8, 5, 4, 6, 1, 2, 0, 3];
      var downN = waiting ? 9 : Math.min(9, Math.ceil(9 * g.reps / need - 0.001)), captain = g.level >= 10, src = captain ? this.A.props.captain : this.A.props.soldier;
      crowd = spots.map(function (p, n) {
        var isDown = order.indexOf(n) < downN, S = 176 * p[2] * (captain ? 1.1 : 1), side = n % 2 ? 1 : -1;
        return { src: src, style: 'left:' + px(p[0] - S / 2) + ';top:' + px(p[1] - S * 0.94 + (1 - fall) * 46) + ';width:' + px(S) + ';height:' + px(S) + ';z-index:' + Math.round(p[1]) + ';transform-origin:50% 93%;transition:transform .32s cubic-bezier(.4,1.6,.5,1),filter .3s,opacity .3s;transform:rotate(' + (isDown ? 84 * side : 0) + 'deg);opacity:' + (waiting ? Math.max(0, 1 - tb / 0.5) : Math.min(1, fall * 4)).toFixed(2) + ';filter:' + (isDown ? 'brightness(.72) saturate(.7)' : 'drop-shadow(0 6px 6px rgba(0,0,0,.5))') };
      });
      if (since < 0.75) roarRing = ell(60 + since / 0.75 * 300, (60 + since / 0.75 * 300) * k) + ';border:5px solid ' + g.c + ';box-shadow:0 0 30px ' + g.c + ',inset 0 0 30px ' + g.c + ';opacity:' + (1 - since / 0.75).toFixed(2);
      if (since < 0.5) boltStyle = 'opacity:' + ((this.lastPerfect ? 1 : 0.75) * (1 - since / 0.5) * (0.7 + 0.3 * Math.sin(t / 22))).toFixed(2) + ';transform:scale(' + (1.02 + since * 0.5).toFixed(3) + ')';
      featText = 'Your look alone drops ' + f[2] + ' up to ' + (3 + g.level * 3) + ' metres away';
      objLabel = waiting ? 'ALL DOWN!' : downN + ' OF 9 ARE DOWN'; leftText = waiting ? 'a tougher squad is coming' : left + (left === 1 ? ' roar' : ' roars') + ' until they all drop';
    }
    // ---- the camera: a kick on every hit, it leans a little with the mouse, and it lurches aside when you dodge ----
    var sk = this.shakeAmp, cam = 'transform:translate(' + (Math.sin(t / 23) * sk - this.sx * 10 + camX).toFixed(1) + 'px,' + (Math.cos(t / 17) * sk * 0.7 - this.sy * 6).toFixed(1) + 'px) rotate(' + camR.toFixed(2) + 'deg) scale(' + (1.0 + sk * 0.0022 + Math.abs(camX) * 0.0006).toFixed(4) + ')';
    if (brk) {
      var kg = 100 * Math.pow(1.09, g.level), amount = g.id === 'phy' ? (kg >= 1000 ? (kg / 1000).toFixed(1) + ' tons' : Math.round(kg) + ' kg') : (2 + g.level) + ' cm';
      featText = g.id !== 'phy' ? 'Your black fist breaks ' + f[2] + ' ' + amount + ' thick' : f[1] === 'mountain' ? 'Your punch breaks a mountain peak' : 'Your punch breaks ' + f[2] + ' that weighs ' + amount;
      objLabel = waiting ? 'BROKEN!' : f[3] + ' · ' + amount.toUpperCase(); leftText = waiting ? 'a tougher one is coming' : left + (left === 1 ? ' hit' : ' hits') + ' to break it';
    }
    // ---- the numbers this training raises ----
    var up = { hit: g.id === 'phy' ? 1.04 : g.id === 'arm' ? 1.06 : g.id === 'con' ? 1.10 : 0, hp: g.id === 'phy' ? 1.03 : g.id === 'con' ? 1.05 : 0, crit: g.id === 'arm' ? 0.5 : 0, dodge: g.id === 'obs' ? 1 : 0 }, sh = this.shown;
    var row = function (j, label, now, next, act) { return { label: label, now: now, next: act ? '→ ' + next : '', nowStyle: 'transform:scale(' + (1 + 0.28 * self.rowPop[j]).toFixed(3) + ')' + (self.rowPop[j] > 0.3 ? ';color:#FFE07A' : ''), row: 'display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:12px;background:' + (act ? 'rgba(255,255,255,.08)' : 'transparent') + ';border:1.5px solid ' + (act ? g.c : 'rgba(160,185,230,.2)') + (act ? ';box-shadow:0 0 ' + (22 * self.rowPop[j]).toFixed(0) + 'px ' + g.c : ''), dot: 'width:10px;height:10px;border-radius:50%;flex:none;background:' + (act ? g.c : '#5B6B8C') + (act ? ';box-shadow:0 0 10px ' + g.c : '') }; };
    var stats = [row(0, 'HIT HARDER', big(sh.hit), big(sh.hit * (up.hit || 1)), !!up.hit), row(1, 'MORE HEALTH', big(sh.hp), big(sh.hp * (up.hp || 1)), !!up.hp), row(2, 'CRITICAL HITS', big(sh.crit) + '%', big(sh.crit + up.crit) + '%', !!up.crit), row(3, 'ENEMY HITS THAT MISS', big(sh.dodge) + '%', big(sh.dodge + up.dodge) + '%', !!up.dodge)];
    var comets = this.cometList.map(function (c) {
      var u = clamp((t - c.t0) / 560), e = u * u * (3 - 2 * u), ty = 153 + c.j * 58, cx = 420, cy = Math.min(ty, OY) - 150 + c.q * 36;
      var x = (1 - e) * (1 - e) * OX + 2 * (1 - e) * e * cx + e * e * 170, y = (1 - e) * (1 - e) * OY + 2 * (1 - e) * e * cy + e * e * ty, sz = 13 - 5 * e;
      return { style: 'position:absolute;left:' + px(x - sz / 2) + ';top:' + px(y - sz / 2) + ';width:' + px(sz) + ';height:' + px(sz) + ';border-radius:50%;pointer-events:none;background:#FFFFFF;box-shadow:0 0 10px 3px ' + g.c + ',0 0 24px 7px ' + g.c + '88;opacity:' + (u <= 0 ? 0 : 1) };
    });
    var rack = this.list.map(function (r) {
      var act = r.id === self.sel;
      return { pick: self.pick[r.id], icon: r.icon, iconStyle: r.open ? 'filter:drop-shadow(0 3px 5px rgba(0,0,0,.5))' : 'filter:grayscale(1) brightness(.55)', name: r.name, what: r.what, aria: r.name + (r.open ? ', level ' + r.level : ', locked'),
        lv: r.open ? 'LV ' + r.level : 'LOCKED', sub: r.open ? (act ? 'TRAINING NOW' : 'paused') : r.lock,
        style: 'width:100%;height:62px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:0 12px 0 10px;border-radius:14px;backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);background:' + (act ? 'rgba(48,32,6,.84)' : 'rgba(8,14,28,.66)') + ';border:' + (act ? '2.5px solid ' + r.c : '1.5px solid rgba(160,185,230,.3)') + (act ? ';box-shadow:0 0 22px ' + r.c + '66' : '') + (r.open ? '' : ';opacity:.8'),
        nameStyle: 'color:' + (r.open ? '#FFFFFF' : '#A9BBDB'), lvStyle: 'color:' + (r.open ? r.c : '#A9BBDB'), subStyle: 'color:' + (act ? '#FFE07A' : r.open ? '#B9C7E0' : '#FF9A9D') };
    });
    var scale = g.feats.map(function (x) {
      var got = g.level >= x[0], nowOn = x === f, pic = self.A.obj[x[1]] ? self.A.obj[x[1]].t : self.A.props[x[1]], has = !!pic;
      return { thumb: has ? pic : self.A.obj.boulder.t, thumbStyle: (has ? '' : 'visibility:hidden;') + (nowOn ? 'filter:drop-shadow(0 0 6px ' + g.c + ')' : got ? '' : 'filter:brightness(.5) saturate(.4);opacity:.75'), name: x[3], lv: nowOn ? 'NOW' : got ? 'DONE' : 'LV ' + x[0],
        box: 'flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 0 5px;border-radius:9px;border:1.5px solid ' + (nowOn ? g.c : 'rgba(160,185,230,.16)') + ';background:' + (nowOn ? 'rgba(255,255,255,.07)' : 'transparent'),
        nameStyle: 'color:' + (got ? '#FFE7A0' : '#A9BBDB') + ';white-space:nowrap', lvStyle: 'color:' + (nowOn ? '#FFFFFF' : got ? '#C99A3A' : '#C9D6EC') };
    });
    var goals = [];
    g.feats.forEach(function (x) { if (x[0] > g.level) goals.push({ at: 'LV ' + x[0], text: g.goal + x[2] }); });
    if (g.id === 'phy' && g.level < 25) goals.push({ at: 'LV 25', text: "King's Haki opens" });
    goals.sort(function (p, q) { return parseInt(p.at.slice(3), 10) - parseInt(q.at.slice(3), 10); }); goals = goals.slice(0, 3);
    goals.push({ at: 'ALWAYS', text: 'It keeps training while you are away, at half speed' });
    this.lnShown += (this.lnExtra - this.lnShown) * 0.14;
    var train = 23.7 * Math.exp(this.lnShown), num = function (v) { return v >= 1000 ? Math.round(v).toLocaleString('en-US') : v >= 100 ? v.toFixed(0) : v.toFixed(1); };
    var toasts = this.toastList.map(function (b) { return { text: b.text, style: 'position:absolute;left:' + (b.x - 220) + 'px;top:' + b.y + 'px;width:440px;text-align:center;pointer-events:none;font-family:Luckiest Guy,cursive;font-size:' + b.size + 'px;color:' + b.color + ';-webkit-text-stroke:3.5px #0A1222;paint-order:stroke fill;animation:floatUp 1.05s ease-out both' }; });
    return {
      move: this.onMove, press: this.onPress, motes: this.motes, tabs: this.tabs, stats: stats, rack: rack, goals: goals, toasts: toasts, comets: comets, ticks: ticks, scale: scale, scaleTitle: g.scale, sparks: sparks,
      cam: cam, tint: g.id === 'arm' ? 'background:radial-gradient(620px 430px at 652px 520px,rgba(150,90,255,.2),rgba(150,90,255,0))' : g.id === 'con' ? 'background:radial-gradient(700px 480px at 652px 520px,rgba(255,40,40,.2),rgba(255,40,40,0))' : g.id === 'obs' ? 'background:radial-gradient(700px 480px at 652px 560px,rgba(40,210,225,.12),rgba(40,210,225,0))' : 'background:none',
      dark: dark, sightLine: sightLine, sightTag: sightTag, sightText: sightText, ballShadow: ballShadow, ballPath: ballPath, ballHalo: ballHalo, ballStyle: ballStyle, ballSrc: ballSrc, swoosh: swoosh, crowd: crowd, roarRing: roarRing, boltStyle: boltStyle,
      backGlow: backGlow, ringLine: ringLine, dbgOn: !!this.dbg, dbgText: this.dbgName,
      floorGlow: floorGlow, shadow: shadow, aim: aim, approach: approach, dust: dust,
      objA: objA, objB: objB, imgA: frame(si), imgB: frame(si + 1), sheetS: A.s, boom: boom, imgBoom: imgBoom, sheetB: BA.b, comet: comet, impact: impact,
      headText: g.plain + ' · LEVEL ' + g.level, levelPop: 'transform:scale(' + (1 + 0.3 * this.pop).toFixed(3) + ')', featText: featText, featStyle: 'color:' + g.c,
      objLabel: objLabel, leftText: leftText, verb: g.verb,
      flash: t - this.flashAt < 700 && t > 800,
      awayOn: t < 2600, awayText: 'WHILE YOU WERE AWAY · 6 HITS',
      btnGlow: 'box-shadow:0 5px 0 #4A2C04,0 0 ' + (inWin ? 26 : 0) + 'px ' + (inWin ? 8 : 0) + 'px rgba(255,224,122,.9)',
      streakText: this.worth().toFixed(2), streakNote: this.streak >= 4 ? 'the most' : this.streak > 0 ? 'keep going' : 'perfect: ×2',
      streakStyle: 'color:' + (this.streak > 0 ? '#FFE07A' : '#A9BBDB') + ';-webkit-text-stroke:2px #0A1222;paint-order:stroke fill;display:inline-block;transform:scale(' + (1 + 0.3 * this.pulse).toFixed(3) + ')',
      trainText: num(train), powerText: num(6.2 * 1.69 * train),
      trainChip: 'transform:scale(' + (1 + 0.14 * this.pop).toFixed(3) + ');box-shadow:0 0 ' + (30 * this.pop).toFixed(0) + 'px rgba(255,196,64,.9)'
    };
  }
}); } };
