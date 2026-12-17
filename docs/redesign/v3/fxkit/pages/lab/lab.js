/* THE LAB (brief 001): toys for trying a feel, opened from the MORE map's LAB plate. Not the game.
   A toy is ONE LINE in TOYS below. at: its folder under pages/ (it must hold index.html). pic: a 192 x 108 picture in pages/lab/ shown x2 (make one
   with pic.js), or leave it out for the green bottle. A toy whose folder is not there yet is not shown: in the game bundle build_bundle.sh copies the
   folders that exist and writes window.LAB_HAVE; outside the bundle each toy's index.html is asked for once (HEAD).
   build_bundle.sh reads each toy's at value straight from this file: keep one toy per line, the folder in single quotes. inner: a page the toy shows
   in a frame (the FIGHT staging, brief 034: lab/stagings/deck/ wraps fight/lab/cast/deck/ unchanged; brief 051: lab/stagings/v4/ wraps fight/lab/v4/); build_bundle.sh copies it the same way.
   SWARM: BEST OF (brief 055) loads the twelve swarm lane pages (fight/lab/swarm/<lane>/) in its own frame; build_bundle.sh copies those lanes and its stills.png.
   FIGHT: THE SLICE (FIRST tile, 2026-12-15): lab/slice/ shows the full fight page fight/lab/slice/ (inner) full stage in a frame; build_bundle.sh copies
   it, its hud files and every script it names. FIGHT: 12 WAYS (brief 065, second tile) plays the twelve generation-1 fight pages (fight/lab/core2/a..l/) in its own frame; build_bundle.sh copies them
   and every script they name. FIGHT v4 was rejected by the owner: it is kept, as the LAST tile. Nine or more toys: two rows of five 224 px cards, no sub-line
   (pictures over words; the line stays in TOYS for fewer toys). */
(function () {
  'use strict';
  var TOYS = [
    { name: 'FIGHT: THE SLICE', line: 'The full fight page', at: 'lab/slice/', pic: 'pics/slice.png', inner: 'fight/lab/slice/' },
    { name: 'FIGHT: 12 WAYS', line: 'Twelve fights, one idea each', at: 'lab/fight12/', pic: 'pics/fight12.png' },
    { name: 'SWARM: BEST OF', line: 'The judged best, played live', at: 'lab/swarmbest/', pic: 'pics/swarmbest.png' },
    { name: 'FIGHT: DECK', line: 'The deck fight, loot fountain', at: 'lab/stagings/deck/', pic: 'pics/deck.png', inner: 'fight/lab/cast/deck/' },
    { name: 'DOJO', line: 'Every skill and every hit', at: 'fight/lab/dojo/', pic: 'pics/dojo.png', picY: 0 },
    { name: 'BUY AUTO?', line: 'Five ways to sell AUTO FISH', at: 'lab/buttons3/final/', pic: 'pics/buyauto.png' },
    { name: 'SEA 1', line: 'A minute of fighting at sea', at: 'fight/lab/seatoy/', pic: 'pics/sea1.png' },
    { name: 'THE ROLL', line: 'How a roll should feel', at: 'rerolls/lab/toy/', pic: 'pics/roll.png' },
    { name: 'SKILL FEEL', line: 'How a hit should feel', at: 'fight/lab/animlab/', pic: 'pics/skillfeel.png' },
    { name: 'FIGHT v4', line: 'the ship is the menu (base)', at: 'lab/stagings/v4/', pic: 'pics/v4.png', inner: 'fight/lab/v4/' }
  ];

  var CSS = [
    ".lab{position:absolute;left:0;top:0;width:1280px;height:584px;overflow:hidden;font:400 28px/1 'Jersey 25',sans-serif;letter-spacing:1px;color:#F4F8FF;-webkit-user-select:none;user-select:none}",
    ".lab canvas{image-rendering:pixelated;display:block}",
    ".lab-bg{position:absolute;left:0;top:0;width:1280px;height:584px}",
    ".lab-plate{position:absolute;left:50%;top:18px;transform:translateX(-50%);height:64px;padding:0 26px 6px;display:flex;align-items:center;gap:12px;white-space:nowrap;font-size:40px;line-height:40px;color:#FFE6B8;text-shadow:0 4px #2A1206;border:3px solid transparent;border-image:var(--lab-sign) 6 fill / 18px;image-rendering:pixelated}",
    ".lab-plate b{font-weight:400;color:#B6FFC8}",
    ".lab-row{position:absolute;left:0;top:118px;width:1280px;display:flex;justify-content:center;gap:16px}",
    ".lab-toy{position:relative;width:384px;padding:9px 9px 10px;cursor:pointer;border:3px solid transparent;border-image:var(--lab-plate) 6 fill / 18px;image-rendering:pixelated;transition:transform .1s steps(2)}",
    ".lab-toy:hover{transform:translateY(-6px)}.lab-toy:active{transform:translateY(2px)}",
    ".lab-pic{width:384px;height:216px;background:#0A1024 no-repeat 0 0 / 384px 216px;image-rendering:pixelated;border:3px solid #05070F;box-sizing:content-box;margin-left:-3px;display:flex;align-items:center;justify-content:center}",
    ".lab-toy b{display:block;font-weight:400;font-size:40px;line-height:40px;color:#FFE27A;margin:8px 0 2px 2px}",
    ".lab-toy em{display:block;font-style:normal;font-size:24px;line-height:24px;color:#C9D6F0;margin-left:2px}",
    ".lab-go{position:absolute;right:12px;bottom:14px;height:48px;padding:0 16px 5px;display:flex;align-items:center;font-size:32px;color:#3A1A02;border:3px solid transparent;border-image:var(--lab-cast) 6 fill / 18px;image-rendering:pixelated}",
    /* four or more toys: narrower cards (the picture keeps its x2 pixels and shows its middle 144 art px; TRY sits on the picture so the line is never cut) */
    ".lab-row.many{gap:10px}.many .lab-toy{width:288px}.many .lab-pic{width:288px;background-position:-48px 0}.many .lab-go{bottom:auto;top:166px;right:14px}",
    /* five or more toys: 248 px cards (the picture shows its middle 112 art px, x2) */
    ".lab-row.five{gap:8px}.five .lab-toy{width:224px}.five .lab-pic{width:224px;background-position:-80px 0}.five .lab-toy b{font-size:36px;line-height:36px}.five .lab-go{top:166px;right:12px}",
    /* six or more toys (brief 034): two rows of 288 px cards (4 + 2), row top 92; the picture shows its middle 144 x 66 art px (x2; picY: a toy's own top, in screen px), TRY on the picture */
    ".lab-row.seven{top:92px;flex-wrap:wrap;gap:8px 10px}.seven .lab-toy{width:288px}.seven .lab-pic{width:288px;height:132px;background-position:-48px -42px}.seven .lab-toy b{font-size:36px;line-height:36px;margin-top:6px}.seven .lab-toy em{white-space:nowrap}.seven .lab-go{top:84px;right:14px}",
    /* nine or more toys (brief 065): two rows of 5 cards of 224 px (5 + 4), row top 92; the picture shows its middle 112 x 66 art px (x2); the name
       only, 32 px (the sub-line is left out); TRY on the picture */
    ".lab-row.nine{top:92px;flex-wrap:wrap;gap:12px 8px}.nine .lab-toy{width:224px}.nine .lab-pic{width:224px;height:132px;background-position:-80px -42px}.nine .lab-toy b{font-size:32px;line-height:34px;margin:8px 0 4px 2px;white-space:nowrap}.nine .lab-toy em{display:none}.nine .lab-go{top:84px;right:12px}",
    ".lab-none{position:absolute;left:0;top:300px;width:1280px;text-align:center;font-size:32px;color:#8E9CBC}"
  ].join('\n');

  function mk(tag, cls, par, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }

  /* the room: a dark night board, dithered stripes of art pixels (x4), a shelf plank under the toys */
  function room() {
    var w = 320, h = 146, c = document.createElement('canvas'), x, y; c.width = w; c.height = h; c.className = 'lab-bg'; c.style.width = '1280px'; c.style.height = '584px';
    var g = c.getContext('2d');
    for (y = 0; y < h; y++) { var band = Math.floor(y / 12) % 2; g.fillStyle = band ? '#0C1330' : '#0A1028'; g.fillRect(0, y, w, 1); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; if (((n >>> 0) % 997) < 3) { g.fillStyle = (n & 1) ? '#5FD4FF' : '#B6FFC8'; g.fillRect(x, y, 1, 1); } }
    g.fillStyle = '#5E3C22'; g.fillRect(0, 112, w, 7); g.fillStyle = '#76502C'; g.fillRect(0, 112, w, 1); g.fillStyle = '#2C1A0C'; g.fillRect(0, 119, w, 2);
    for (x = 6; x < w; x += 52) { g.fillStyle = '#180C04'; g.fillRect(x, 114, 2, 2); }
    return c;
  }

  function have(t, done) {
    if (window.LAB_HAVE) return done(window.LAB_HAVE.indexOf(t.at) >= 0);
    if (!window.fetch || location.protocol === 'file:') return done(true);
    fetch('../' + t.at + 'index.html', { method: 'HEAD' }).then(function (r) { done(r.ok); }, function () { done(false); });
  }

  var shown = [];
  window.PAGE_LAB = {
    toys: TOYS,
    open: function (box) {
      if (!document.getElementById('lab-css')) { var st = mk('style', '', document.head); st.id = 'lab-css'; st.textContent = CSS; }
      var root = mk('div', 'lab', box), T = SHELL.test, v = root.style;
      v.setProperty('--lab-plate', T.frame({ line: '#05070F', trim: '#FFC440', hi: '#24336A', face: '#131C40', lo: '#0A1024' }));
      v.setProperty('--lab-cast', T.frame({ line: '#4A2402', trim: '#FFF3D6', hi: '#FFF0A8', face: '#FFC440', lo: '#E07A10', lip: 3 }));
      v.setProperty('--lab-sign', T.frame({ line: '#2A1808', trim: '#C08A4C', hi: '#A8733E', face: '#7C4F29', lo: '#5A3618' }));
      root.appendChild(room());
      var plate = mk('div', 'lab-plate', root), bottle = SHELL.test.icon('lab'), bc = document.createElement('canvas');
      bc.width = bottle.width; bc.height = bottle.height; bc.getContext('2d').drawImage(bottle, 0, 0); bc.style.width = bc.style.height = (bottle.width * 2) + 'px'; plate.appendChild(bc);
      mk('b', '', plate, 'LAB:'); mk('span', '', plate, 'TOYS FOR TRYING A FEEL. NOT THE GAME.');
      var row = mk('div', 'lab-row', root), left = TOYS.length, slots = TOYS.map(function () { return null; });
      TOYS.forEach(function (t, i) { have(t, function (ok) { slots[i] = ok ? t : null; if (--left === 0) draw(); }); });
      function draw() {
        shown = slots.filter(Boolean); if (shown.length > 8) row.className += ' nine'; else { if (shown.length > 3) row.className += ' many'; if (shown.length > 5) row.className += ' seven'; else if (shown.length > 4) row.className += ' five'; }
        if (!shown.length) { mk('div', 'lab-none', root, 'NO TOYS ON THE SHELF YET'); return; }
        shown.forEach(function (t) {
          var e = mk('div', 'lab-toy', row), pic = mk('div', 'lab-pic', e); e.setAttribute('data-at', t.at);
          if (t.pic) { pic.style.backgroundImage = 'url(' + t.pic + ')'; if (t.picY !== undefined && / (seven|nine)/.test(row.className)) pic.style.backgroundPositionY = -t.picY + 'px'; }
          else { var ic = SHELL.test.icon('lab'), k = 8, cc = document.createElement('canvas'); cc.width = ic.width; cc.height = ic.height; cc.getContext('2d').drawImage(ic, 0, 0); cc.style.width = cc.style.height = ic.width * k + 'px'; pic.appendChild(cc); }
          mk('b', '', e, t.name); mk('em', '', e, t.line); mk('div', 'lab-go', e, 'TRY');
          e.addEventListener('click', function () { SHELL.goTo('../' + t.at + 'index.html'); });
        });
        window.LAB_READY = 1;
      }
    },
    shown: function () { return shown.map(function (t) { return t.name; }); }
  };
})();
