PAGES["rerolls"] = {"head": "\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Luckiest+Guy&amp;family=Michroma&amp;family=Roboto+Mono:wght@500;700&amp;family=Figtree:wght@600;700;800;900&amp;display=swap\" rel=\"stylesheet\">\n<style>\nbody{margin:0;background:#000}\nbutton{font-family:inherit;cursor:pointer}\n.grp>*{pointer-events:auto}\n.buy{transition:transform .14s cubic-bezier(.2,1.6,.4,1),filter .14s}.buy:hover{transform:translateY(-3px) scale(1.04);filter:brightness(1.12)}.buy:active{transform:translateY(3px) scale(.95)}\n.soft{transition:filter .14s,transform .14s}.soft:hover{filter:brightness(1.25)}.soft:active{transform:scale(.96)}\n.nv{transition:transform .22s cubic-bezier(.2,1.7,.4,1)}.nv:hover{transform:translateY(-8px) scale(1.12)}\n.case{transition:transform .16s cubic-bezier(.2,1.6,.4,1),filter .16s}.case:hover{transform:translateX(5px);filter:brightness(1.15)}\n@keyframes fxrise{0%{transform:translate(0,0) rotate(0deg);opacity:0}10%{opacity:var(--o)}75%{opacity:var(--o)}100%{transform:translate(var(--x),-640px) rotate(var(--r));opacity:0}}\n@keyframes fxfall{0%{transform:translate(0,0) rotate(0deg);opacity:0}10%{opacity:var(--o)}75%{opacity:var(--o)}100%{transform:translate(var(--x),640px) rotate(var(--r));opacity:0}}\n@keyframes fxin{0%{transform:translate(var(--x),var(--y)) scale(1);opacity:0}15%{opacity:var(--o)}100%{transform:translate(0,0) scale(.2);opacity:0}}\n@keyframes turn{to{transform:rotate(360deg)}}\n@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}\n@keyframes breathe{from{opacity:.35}to{opacity:.9}}\n</style>\n", "tpl": "\n\n<div style=\"width: 1280px; height: 720px; position: relative; overflow: hidden; background: #05070F; color: #EEF2F8; font-family: Figtree, system-ui, sans-serif; user-select: none\">\n\n  <!-- the live 3D stage: the room, the dial and the fruit while it is taken are drawn here. You can grab the fruit and turn it -->\n  <canvas id=\"gx\" width=\"1280\" height=\"720\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; cursor: grab\"></canvas>\n\n  <div style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; transform-origin: 640px 300px; pointer-events: none; {{cam}}\">\n    <!-- the element behind the fruit: fire, sun-fire, dark smoke, frost -->\n    <sc-for list=\"{{fxBack}}\" as=\"e\" hint-placeholder-count=\"4\"><div style=\"position: absolute; width: 192px; height: 256px; pointer-events: none; transform-origin: 50% 100%; {{e.style}}\"></div></sc-for>\n\n    <!-- lightning -->\n    <sc-for list=\"{{bolts}}\" as=\"y\" hint-placeholder-count=\"12\"><div style=\"position: absolute; height: 3px; border-radius: 2px; transform-origin: 0 50%; pointer-events: none; {{y.style}}\"></div></sc-for>\n\n    <!-- the Devil Fruit itself -->\n    <div style=\"position: absolute; left: 0; top: 0; width: 640px; height: 640px; pointer-events: none; {{hero}}\"></div>\n    <div style=\"position: absolute; left: 0; top: 0; width: 640px; height: 640px; pointer-events: none; {{ghost}}\"></div>\n\n    <sc-for list=\"{{fxFront}}\" as=\"g\" hint-placeholder-count=\"3\"><div style=\"position: absolute; width: 192px; height: 256px; pointer-events: none; transform-origin: 50% 100%; {{g.style}}\"></div></sc-for>\n\n    <!-- the others in a roll of several: small, climbing with the big one -->\n    <!-- a roll of several: what each one turned out to be, filling in the order they dropped out (weakest first, the best last) -->\n    <sc-for list=\"{{tray}}\" as=\"z\" hint-placeholder-count=\"10\">\n      <div style=\"position: absolute; box-sizing: border-box; pointer-events: none; {{z.box}}\"><div style=\"position: absolute; left: 50%; top: 50%; pointer-events: none; {{z.pic}}\"></div></div>\n    </sc-for>\n    <div style=\"position: absolute; left: 540px; top: 236px; width: 200px; text-align: center; font-family: 'Luckiest Guy', cursive; line-height: 1; -webkit-text-stroke: 6px #0A0C1C; paint-order: stroke fill; pointer-events: none; {{orbNStyle}}\">{{orbN}}<div style=\"font-family: Michroma, sans-serif; font-size: 11px; letter-spacing: 4px; font-weight: 700; color: #fff; -webkit-text-stroke: 0; margin-top: 2px; text-shadow: 0 0 8px #05060E\">STILL IN</div></div>\n  </div>\n\n  <!-- what the fruit is made of fills the air -->\n  <sc-for list=\"{{fx}}\" as=\"p\" hint-placeholder-count=\"30\"><div style=\"position: absolute; pointer-events: none; {{p.wrap}}\"><div style=\"{{p.dot}}\"></div></div></sc-for>\n  <div style=\"position: absolute; inset: 0; pointer-events: none; transition: opacity .3s; {{edge}}\"></div>\n\n  <!-- tap anywhere while it climbs to hurry it -->\n  <button aria-label=\"Hurry\" onClick=\"{{skip}}\" style=\"position: absolute; left: 300px; top: 60px; width: 680px; height: 520px; background: transparent; border: 0; cursor: pointer; {{skipStyle}}\"></button>\n\n  <div class=\"grp\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; pointer-events: none; transform-origin: 640px 30px; {{grpT}}\">\n  <!-- header: which kind you are rolling, and how many rolls you hold -->\n  <div style=\"position: absolute; left: 26px; top: 18px; pointer-events: none\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 4px; color: #B9C6E2\">REROLLS</div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 26px; letter-spacing: 1px; color: #FFC440; -webkit-text-stroke: 4px #2A1406; paint-order: stroke fill; margin-top: 1px\">DEVIL FRUITS</div>\n  </div>\n  <div style=\"position: absolute; left: 0; top: 14px; width: 1280px; display: flex; justify-content: center; gap: 8px; pointer-events: none\">\n    <sc-for list=\"{{kinds}}\" as=\"t\" hint-placeholder-count=\"4\">\n      <div style=\"height: 40px; padding: 0 16px; border-radius: 13px; display: flex; align-items: center; gap: 9px; box-sizing: border-box; {{t.style}}\">\n        <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 15px; letter-spacing: 1px\">{{t.name}}</span>\n        <span style=\"font-family: 'Roboto Mono', monospace; font-size: 12px; font-weight: 700; padding: 2px 7px; border-radius: 8px; background: rgba(0,0,0,.35)\">{{t.count}}</span>\n      </div>\n    </sc-for>\n  </div>\n  <div style=\"position: absolute; left: 988px; top: 8px; width: 272px; height: 52px; border-radius: 14px; box-sizing: border-box; border: 1.5px solid; overflow: hidden; {{slBox}}\">\n    <div style=\"position: absolute; left: 0; top: 0; height: 52px; {{slFill}}\"></div>\n    <div style=\"position: absolute; left: 12px; top: 6px; font-family: Michroma, sans-serif; font-size: 7.5px; letter-spacing: 2px; font-weight: 700; {{slLabelStyle}}\">{{slLabel}}</div>\n    <div style=\"position: absolute; left: 12px; top: 17px; font-family: 'Luckiest Guy', cursive; font-size: 19px; line-height: 1; white-space: nowrap; {{slValStyle}}\">{{slVal}}</div>\n    <div style=\"position: absolute; left: 12px; top: 38px; font-family: Michroma, sans-serif; font-size: 7px; letter-spacing: 1px; font-weight: 700; white-space: nowrap; {{slOddsStyle}}\">{{slOdds}}</div>\n    <button class=\"buy\" aria-label=\"Add 15 minutes of double luck for the whole server\" onClick=\"{{slBuy}}\" style=\"position: absolute; right: 6px; top: 6px; height: 40px; padding: 0 10px; border-radius: 10px; border: 2px solid #0B2A10; background: linear-gradient(180deg, #B8FF8A, #4FD060); color: #0B2A10; font-family: 'Luckiest Guy', cursive; font-size: 13px; line-height: 1.05; letter-spacing: .5px; box-shadow: 0 4px 0 #1E6A2A\">+15 MIN<div style=\"font-family: 'Roboto Mono', monospace; font-size: 10px; font-weight: 700\">199 R$</div></button>\n  </div>\n\n  </div>\n\n  <!-- the name of what is in front of you -->\n  <div style=\"position: absolute; left: 300px; top: 66px; width: 680px; text-align: center; pointer-events: none; {{plate}}\">\n    <div style=\"display: inline-flex; align-items: center; gap: 8px; height: 22px; padding: 0 12px; border-radius: 11px; font-family: Michroma, sans-serif; font-size: 9.5px; letter-spacing: 2.5px; font-weight: 700; color: #0A0C1C; {{pillStyle}}\">{{pillText}}</div>\n    <div style=\"font-family: 'Luckiest Guy', cursive; line-height: 1; letter-spacing: 1.5px; color: #fff; -webkit-text-stroke: 5px #0A0C1C; paint-order: stroke fill; white-space: nowrap; margin-top: 5px; {{nameStyle}}\">{{nameText}}</div>\n    <div style=\"font-family: Michroma, sans-serif; font-size: 9.5px; letter-spacing: 3px; color: #C9D6EC; margin-top: 3px; text-shadow: 0 1px 6px #05060E\">{{tagLine}}</div>\n  </div>\n  <sc-if value=\"{{showNew}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 866px; top: 62px; height: 26px; padding: 0 12px; border-radius: 8px; background: #7BF0A4; color: #06200F; font-family: 'Luckiest Guy', cursive; font-size: 16px; letter-spacing: 1px; display: flex; align-items: center; transform: rotate(8deg); box-shadow: 0 4px 0 rgba(0,0,0,.4); pointer-events: none; {{newStyle}}\">NEW!</div>\n  </sc-if>\n\n  <!-- the whole server hears about a great one -->\n  <div style=\"position: absolute; left: 250px; top: 8px; width: 780px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; gap: 10px; font-family: Michroma, sans-serif; font-size: 10px; letter-spacing: 2px; font-weight: 700; pointer-events: none; {{shout}}\">{{shoutText}}</div>\n\n  <!-- the readout while it climbs -->\n  <div style=\"position: absolute; left: 340px; top: 432px; width: 600px; text-align: center; pointer-events: none; {{rdStyle}}\">\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 54px; line-height: 1; letter-spacing: 2px; -webkit-text-stroke: 5px #0A0C1C; paint-order: stroke fill\">{{rdWord}}</div>\n    <div style=\"font-family: Michroma, sans-serif; font-size: 13px; letter-spacing: 5px; margin-top: 4px; color: #fff; text-shadow: 0 0 8px #05060E\">{{rdOdds}}</div>\n    <div style=\"font-family: Michroma, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 3px; margin-top: 7px; color: #7BF0A4; text-shadow: 0 0 8px #05060E, 0 1px 3px #05060E\">{{rdNote}}</div>\n  </div>\n  <!-- a weak one: named, and gone -->\n  <div style=\"position: absolute; left: 340px; top: 446px; width: 600px; text-align: center; pointer-events: none; {{popStyle}}\">\n    <div style=\"font-family: 'Luckiest Guy', cursive; font-size: 28px; letter-spacing: 1px; -webkit-text-stroke: 4px #0A0C1C; paint-order: stroke fill\">{{popName}}</div>\n    <div style=\"font-size: 12.5px; font-weight: 800; color: #C9D6EC; margin-top: 2px; text-shadow: 0 1px 6px #05060E\">{{popNote}}</div>\n  </div>\n\n  <div class=\"grp\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; pointer-events: none; transform-origin: 156px 360px; {{grpL}}\">\n  <!-- ============ left: your three cases. What you use, and what you keep safe ============ -->\n  <div style=\"position: absolute; left: 24px; top: 70px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 3px; color: #A9BBDB; pointer-events: none\">{{caseTitle}}</div>\n  <button class=\"case\" aria-label=\"The fruit you use\" onClick=\"{{tap0}}\" style=\"position: absolute; left: 20px; top: 88px; width: 272px; height: 126px; border-radius: 16px; border: 2px solid; text-align: left; padding: 0; color: #EEF2F8; overflow: hidden; {{c0_box}}\">\n    <div style=\"position: absolute; left: 8px; top: 12px; width: 104px; height: 104px; {{c0_pic}}\"></div>\n    <div style=\"position: absolute; left: 118px; top: 13px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2.5px; {{c0_slotStyle}}\">{{c0_slot}}</div>\n    <div style=\"position: absolute; left: 118px; top: 30px; width: 146px; font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1.02; letter-spacing: .5px\">{{c0_name}}</div>\n    <div style=\"position: absolute; left: 118px; top: 74px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; {{c0_rarStyle}}\">{{c0_rar}}</div>\n    <div style=\"position: absolute; left: 118px; top: 93px; width: 146px; font-size: 11px; font-weight: 800; line-height: 1.15; {{c0_hintStyle}}\">{{c0_hint}}</div>\n  </button>\n  <button class=\"case\" aria-label=\"Stash 1\" onClick=\"{{tap1}}\" style=\"position: absolute; left: 20px; top: 224px; width: 272px; height: 126px; border-radius: 16px; border: 2px solid; text-align: left; padding: 0; color: #EEF2F8; overflow: hidden; {{c1_box}}\">\n    <div style=\"position: absolute; left: 8px; top: 12px; width: 104px; height: 104px; {{c1_pic}}\"></div>\n    <div style=\"position: absolute; left: 118px; top: 13px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2.5px; {{c1_slotStyle}}\">{{c1_slot}}</div>\n    <div style=\"position: absolute; left: 118px; top: 30px; width: 146px; font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1.02; letter-spacing: .5px\">{{c1_name}}</div>\n    <div style=\"position: absolute; left: 118px; top: 74px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; {{c1_rarStyle}}\">{{c1_rar}}</div>\n    <div style=\"position: absolute; left: 118px; top: 93px; width: 146px; font-size: 11px; font-weight: 800; line-height: 1.15; {{c1_hintStyle}}\">{{c1_hint}}</div>\n  </button>\n  <button class=\"case\" aria-label=\"Stash 2\" onClick=\"{{tap2}}\" style=\"position: absolute; left: 20px; top: 360px; width: 272px; height: 126px; border-radius: 16px; border: 2px solid; text-align: left; padding: 0; color: #EEF2F8; overflow: hidden; {{c2_box}}\">\n    <div style=\"position: absolute; left: 8px; top: 12px; width: 104px; height: 104px; {{c2_pic}}\"></div>\n    <div style=\"position: absolute; left: 118px; top: 13px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2.5px; {{c2_slotStyle}}\">{{c2_slot}}</div>\n    <div style=\"position: absolute; left: 118px; top: 30px; width: 146px; font-family: 'Luckiest Guy', cursive; font-size: 18px; line-height: 1.02; letter-spacing: .5px\">{{c2_name}}</div>\n    <div style=\"position: absolute; left: 118px; top: 74px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 2px; font-weight: 700; {{c2_rarStyle}}\">{{c2_rar}}</div>\n    <div style=\"position: absolute; left: 118px; top: 93px; width: 146px; font-size: 11px; font-weight: 800; line-height: 1.15; {{c2_hintStyle}}\">{{c2_hint}}</div>\n    <div style=\"position: absolute; left: 36px; top: 30px; width: 48px; height: 60px; {{lockStyle}}\">\n      <div style=\"position: absolute; left: 9px; top: 0; width: 30px; height: 34px; border: 6px solid #8FA0C2; border-bottom: 0; border-radius: 16px 16px 0 0; box-sizing: border-box\"></div>\n      <div style=\"position: absolute; left: 0; top: 24px; width: 48px; height: 36px; border-radius: 8px; background: linear-gradient(180deg, #B9C6E2, #6F80A4); box-shadow: inset 0 -4px 0 rgba(0,0,0,.25)\"></div>\n      <div style=\"position: absolute; left: 20px; top: 34px; width: 8px; height: 14px; border-radius: 4px; background: #0A0E1E\"></div>\n    </div>\n    <div style=\"position: absolute; left: 118px; top: 84px; height: 32px; padding: 0 12px; border-radius: 10px; border: 2px solid #0B2A10; background: linear-gradient(180deg, #B8FF8A, #4FD060); color: #0B2A10; font-family: 'Luckiest Guy', cursive; font-size: 15px; letter-spacing: .5px; display: flex; align-items: center; gap: 6px; box-shadow: 0 4px 0 #1E6A2A; {{buyStyle}}\">UNLOCK <span style=\"font-family: 'Roboto Mono', monospace; font-size: 11px; font-weight: 700\">149 R$</span></div>\n  </button>\n\n  <!-- every fruit there is: a dot each, lit once you have held it -->\n  <div style=\"position: absolute; left: 20px; top: 498px; width: 272px; height: 140px; border-radius: 16px; background: linear-gradient(180deg, rgba(10,14,32,.80), rgba(6,8,22,.86)); border: 1px solid rgba(160,185,230,.2); pointer-events: none\"></div>\n  <div style=\"position: absolute; left: 34px; top: 510px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2.5px; color: #A9BBDB; pointer-events: none\">FRUITS YOU HAVE HELD</div>\n  <div style=\"position: absolute; left: 190px; top: 503px; width: 90px; text-align: right; font-family: 'Luckiest Guy', cursive; font-size: 20px; color: #FFE7A0; pointer-events: none\">{{foundText}}</div>\n  <sc-for list=\"{{dots}}\" as=\"o\" hint-placeholder-count=\"42\"><div style=\"position: absolute; width: 13px; height: 13px; border-radius: 4px; box-sizing: border-box; pointer-events: none; {{o.style}}\"></div></sc-for>\n  <div style=\"position: absolute; left: 34px; top: 616px; width: 246px; font-size: 10.5px; font-weight: 700; color: #8E9BB8; pointer-events: none\">{{foundNote}}</div>\n\n  </div>\n\n  <div class=\"grp\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; pointer-events: none; transform-origin: 1124px 360px; {{grpR}}\">\n  <!-- ============ right: what this fruit does, or your odds ============ -->\n  <div style=\"position: absolute; left: 988px; top: 70px; width: 272px; height: 568px; border-radius: 18px; background: linear-gradient(180deg, rgba(10,14,32,.82), rgba(6,8,22,.88)); border: 1.5px solid; pointer-events: none; {{panel}}\"></div>\n  <button class=\"soft\" aria-label=\"What it does\" onClick=\"{{tabPower}}\" style=\"position: absolute; left: 1000px; top: 80px; width: 122px; height: 28px; border-radius: 9px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: .8px; font-weight: 700; white-space: nowrap; {{tpStyle}}\">WHAT IT DOES</button>\n  <button class=\"soft\" aria-label=\"Your odds\" onClick=\"{{tabOdds}}\" style=\"position: absolute; left: 1128px; top: 80px; width: 120px; height: 28px; border-radius: 9px; font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: .8px; font-weight: 700; white-space: nowrap; {{toStyle}}\">YOUR ODDS</button>\n\n  <sc-if value=\"{{showPower}}\" hint-placeholder-val=\"{{ true }}\">\n    <div style=\"position: absolute; left: 1000px; top: 120px; width: 250px; display: flex; flex-wrap: nowrap; gap: 4px; pointer-events: none\">\n      <sc-for list=\"{{stats}}\" as=\"s\" hint-placeholder-count=\"2\"><div style=\"height: 23px; padding: 0 7px; border-radius: 8px; display: flex; align-items: center; font-family: 'Roboto Mono', monospace; font-size: 10.5px; font-weight: 700; white-space: nowrap; {{s.style}}\">{{s.text}}</div></sc-for>\n    </div>\n    <div style=\"position: absolute; left: 1002px; top: 156px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2.5px; color: #A9BBDB; pointer-events: none\">{{movesTitle}}</div>\n    <sc-for list=\"{{moves}}\" as=\"m\" hint-placeholder-count=\"4\">\n      <div style=\"position: absolute; left: 1000px; width: 248px; height: 50px; box-sizing: border-box; border-radius: 4px 12px 12px 4px; background: linear-gradient(90deg, rgba(8,10,24,.95), rgba(8,10,24,.6)); border-left: 4px solid; pointer-events: none; {{m.style}}\">\n        <div style=\"position: absolute; left: 10px; top: 6px; font-family: Michroma, sans-serif; font-size: 7px; letter-spacing: 1.5px; font-weight: 700; {{m.roleStyle}}\">{{m.role}}</div>\n        <div style=\"position: absolute; left: 10px; top: 16px; font-size: 14.5px; font-weight: 900; letter-spacing: .2px; white-space: nowrap\">{{m.name}}</div>\n        <div style=\"position: absolute; left: 10px; top: 33px; width: 180px; font-size: 10px; font-weight: 700; color: #A9BBDB; white-space: nowrap\">{{m.fx}}</div>\n        <div style=\"position: absolute; right: 9px; top: 12px; font-family: 'Luckiest Guy', cursive; font-size: 21px; -webkit-text-stroke: 3px #0A0C1C; paint-order: stroke fill; {{m.pctStyle}}\">{{m.pct}}</div>\n      </div>\n    </sc-for>\n    <sc-if value=\"{{hasPassive}}\" hint-placeholder-val=\"{{ false }}\">\n      <div style=\"position: absolute; left: 1000px; width: 248px; box-sizing: border-box; padding: 7px 10px; border-radius: 10px; border: 1.5px dashed; background: rgba(8,10,24,.8); font-size: 11px; font-weight: 800; line-height: 1.25; pointer-events: none; {{passiveStyle}}\">{{passive}}</div>\n    </sc-if>\n    <div style=\"position: absolute; left: 1002px; top: 566px; width: 244px; pointer-events: none\">\n      <div style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2.5px; color: #A9BBDB\">YOUR BIGGEST HIT WITH IT</div>\n      <div style=\"display: flex; align-items: baseline; gap: 8px; margin-top: 3px\">\n        <span style=\"font-family: 'Roboto Mono', monospace; font-size: 13px; font-weight: 700; color: #8E9BB8; {{oldStyle}}\">{{oldDmg}}</span>\n        <span style=\"font-family: 'Luckiest Guy', cursive; font-size: 30px; line-height: 1; -webkit-text-stroke: 4px #0A0C1C; paint-order: stroke fill; {{newDmgStyle}}\">{{newDmg}}</span>\n        <span style=\"height: 20px; padding: 0 8px; border-radius: 10px; display: inline-flex; align-items: center; font-size: 12px; font-weight: 900; {{deltaStyle}}\">{{delta}}</span>\n      </div>\n      <div style=\"font-size: 10.5px; font-weight: 800; color: #C9D6EC; margin-top: 2px\">{{verdict}}</div>\n    </div>\n  </sc-if>\n\n  <sc-if value=\"{{showOdds}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 1002px; top: 120px; width: 244px; pointer-events: none\">\n      <div style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2.5px; color: #A9BBDB\">CERTAIN, IF LUCK DOES NOT COME FIRST</div>\n    </div>\n    <sc-for list=\"{{pities}}\" as=\"q\" hint-placeholder-count=\"3\">\n      <div style=\"position: absolute; left: 1002px; width: 244px; pointer-events: none; {{q.wrap}}\">\n        <div style=\"display: flex; justify-content: space-between; align-items: baseline\"><span style=\"font-family: Michroma, sans-serif; font-size: 9.5px; letter-spacing: 1.5px; font-weight: 700; {{q.nameStyle}}\">{{q.name}}</span><span style=\"font-family: 'Luckiest Guy', cursive; font-size: 17px; color: #fff\">{{q.left}}</span></div>\n        <div style=\"height: 7px; border-radius: 4px; background: rgba(160,185,230,.16); margin-top: 4px; overflow: hidden\"><div style=\"height: 7px; border-radius: 4px; {{q.fill}}\"></div></div>\n      </div>\n    </sc-for>\n    <div style=\"position: absolute; left: 1002px; top: 272px; width: 244px; font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2.5px; color: #A9BBDB; pointer-events: none\">{{ratesTitle}}</div>\n    <sc-for list=\"{{rates}}\" as=\"r\" hint-placeholder-count=\"7\">\n      <div style=\"position: absolute; left: 1000px; width: 248px; height: 34px; box-sizing: border-box; border-radius: 9px; background: rgba(8,10,24,.7); display: flex; align-items: center; justify-content: space-between; padding: 0 10px; pointer-events: none; {{r.style}}\">\n        <span style=\"font-family: Michroma, sans-serif; font-size: 9.5px; letter-spacing: 1.5px; font-weight: 700; {{r.nameStyle}}\">{{r.name}}</span>\n        <span style=\"font-family: 'Roboto Mono', monospace; font-size: 11.5px; font-weight: 700; color: #EEF2F8\">{{r.odds}}</span>\n      </div>\n    </sc-for>\n    <div style=\"position: absolute; left: 1002px; top: 566px; width: 244px; font-size: 11px; font-weight: 700; line-height: 1.35; color: #A9BBDB; pointer-events: none\">{{oddsNote}}</div>\n  </sc-if>\n\n  </div>\n\n  <div class=\"grp\" style=\"position: absolute; left: 0; top: 0; width: 1280px; height: 720px; pointer-events: none; transform-origin: 640px 600px; {{grpB}}\">\n  <!-- ============ what you do ============ -->\n  <sc-if value=\"{{showRoll}}\" hint-placeholder-val=\"{{ true }}\">\n    <div style=\"position: absolute; left: 300px; top: 526px; width: 680px; display: flex; justify-content: center; align-items: center; gap: 6px\">\n      <button class=\"soft\" aria-label=\"Roll one\" onClick=\"{{n1}}\" style=\"width: 46px; height: 30px; border-radius: 9px; font-family: 'Luckiest Guy', cursive; font-size: 14px; {{n1Style}}\">1x</button>\n      <button class=\"soft\" aria-label=\"Roll three\" onClick=\"{{n3}}\" style=\"width: 46px; height: 30px; border-radius: 9px; font-family: 'Luckiest Guy', cursive; font-size: 14px; {{n3Style}}\">3x</button>\n      <button class=\"soft\" aria-label=\"Roll five\" onClick=\"{{n5}}\" style=\"width: 46px; height: 30px; border-radius: 9px; font-family: 'Luckiest Guy', cursive; font-size: 14px; {{n5Style}}\">5x</button>\n      <button class=\"soft\" aria-label=\"Roll ten\" onClick=\"{{n10}}\" style=\"width: 52px; height: 30px; border-radius: 9px; font-family: 'Luckiest Guy', cursive; font-size: 14px; {{n10Style}}\">10x</button>\n      <div style=\"width: 14px\"></div>\n      <button class=\"soft\" aria-label=\"Speed of the show\" onClick=\"{{speed}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px solid rgba(160,185,230,.35); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">{{speedText}}</button>\n      <button class=\"soft\" aria-label=\"Let weak rolls go by themselves\" onClick=\"{{weak}}\" style=\"height: 30px; padding: 0 12px; border-radius: 9px; background: rgba(10,14,30,.85); color: #C9D6EC; border: 1.5px solid rgba(160,185,230,.35); font-family: Michroma, sans-serif; font-size: 8px; letter-spacing: 1.5px; font-weight: 700\">{{weakText}}</button>\n    </div>\n    <div style=\"position: absolute; left: 300px; top: 564px; width: 680px; display: flex; justify-content: center; align-items: center; gap: 12px\">\n      <div style=\"position: relative; width: 112px; height: 60px; border-radius: 14px; box-sizing: border-box; background: rgba(10,14,30,.85); border: 1.5px solid rgba(160,185,230,.3)\">\n        <div style=\"position: absolute; left: 0; top: 6px; width: 110px; text-align: center; font-family: Michroma, sans-serif; font-size: 6.5px; letter-spacing: 1.5px; font-weight: 700; color: #8FA0C2\">YOUR LAST ROLLS</div>\n        <sc-for list=\"{{hist}}\" as=\"h\" hint-placeholder-count=\"12\"><div style=\"position: absolute; width: 11px; height: 11px; border-radius: 50%; box-sizing: border-box; {{h.style}}\"></div></sc-for>\n      </div>\n      <button class=\"buy\" aria-label=\"Roll\" onClick=\"{{roll}}\" style=\"width: 300px; height: 60px; border-radius: 18px; border: 3px solid #2A1406; background: linear-gradient(180deg, #FFE27A, #FFB428 55%, #D98A10); color: #2A1406; font-family: 'Luckiest Guy', cursive; font-size: 28px; line-height: .95; letter-spacing: 2px; box-shadow: 0 7px 0 #7A4A08, 0 14px 30px rgba(0,0,0,.5); animation: pulse 1.6s ease-in-out infinite; {{rollStyle}}\">{{rollText}}<div style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2px; margin-top: 3px\">{{rollSub}}</div></button>\n      <button class=\"buy\" aria-label=\"Roll by itself until a better fruit comes\" onClick=\"{{auto}}\" style=\"width: 112px; height: 60px; border-radius: 14px; font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 rgba(0,0,0,.45); {{autoStyle}}\">{{autoText}}<div style=\"font-family: Michroma, sans-serif; font-size: 6.5px; letter-spacing: 1px; font-weight: 700; margin-top: 5px\">{{autoSub}}</div></button>\n    </div>\n  </sc-if>\n  <!-- out of rolls: the one moment the page asks for Robux outright -->\n  <sc-if value=\"{{showOffer}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 330px; top: 498px; width: 620px; height: 128px; border-radius: 18px; box-sizing: border-box; background: rgba(8,12,28,.95); border: 2px solid #FFC440; box-shadow: 0 0 30px rgba(255,196,64,.35), 0 14px 30px rgba(0,0,0,.5)\">\n      <div style=\"position: absolute; left: 0; top: 11px; width: 616px; text-align: center; font-family: 'Luckiest Guy', cursive; font-size: 22px; letter-spacing: 1.5px; color: #FFE7A0\">OUT OF FRUIT ROLLS</div>\n      <div style=\"position: absolute; left: 0; top: 40px; width: 616px; text-align: center; font-family: Michroma, sans-serif; font-size: 9px; letter-spacing: 2px; font-weight: 700; {{offerLineStyle}}\">{{offerLine}}</div>\n      <div style=\"position: absolute; left: 0; top: 62px; width: 616px; display: flex; justify-content: center; gap: 12px\">\n        <button class=\"buy\" aria-label=\"Buy five rolls\" onClick=\"{{buy5}}\" style=\"width: 200px; height: 52px; border-radius: 14px; border: 2.5px solid #0B2A10; background: linear-gradient(180deg, #B8FF8A, #4FD060); color: #0B2A10; font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 #1E6A2A\">5 ROLLS<div style=\"font-family: 'Roboto Mono', monospace; font-size: 11px; font-weight: 700; margin-top: 3px\">29 R$</div></button>\n        <button class=\"buy\" aria-label=\"Buy twenty-five rolls\" onClick=\"{{buy25}}\" style=\"width: 240px; height: 52px; border-radius: 14px; border: 2.5px solid #2A1406; background: linear-gradient(180deg, #FFE27A, #FFB428 55%, #D98A10); color: #2A1406; font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 #7A4A08; animation: pulse 1.6s ease-in-out infinite\">25 ROLLS<div style=\"font-family: 'Roboto Mono', monospace; font-size: 11px; font-weight: 700; margin-top: 3px\">119 R$ · SAVE 18%</div></button>\n      </div>\n    </div>\n  </sc-if>\n  <!-- looking at a stashed fruit -->\n  <sc-if value=\"{{showSwap}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 300px; top: 470px; width: 680px; display: flex; justify-content: center; gap: 10px\">\n      <button class=\"buy\" aria-label=\"Use this fruit\" onClick=\"{{useSel}}\" style=\"height: 40px; padding: 0 20px; border-radius: 13px; border: 2.5px solid #2A1406; background: linear-gradient(180deg, #FFE27A, #FFB428 55%, #D98A10); color: #2A1406; font-family: 'Luckiest Guy', cursive; font-size: 17px; letter-spacing: 1px; box-shadow: 0 5px 0 #7A4A08\">USE THIS ONE</button>\n      <button class=\"buy\" aria-label=\"Let this fruit go\" onClick=\"{{dropSel}}\" style=\"height: 40px; padding: 0 16px; border-radius: 13px; font-family: 'Luckiest Guy', cursive; font-size: 15px; letter-spacing: 1px; box-shadow: 0 5px 0 rgba(0,0,0,.45); {{dropSelStyle}}\">{{dropSelText}}</button>\n    </div>\n  </sc-if>\n  <!-- a new fruit: where does it go? -->\n  <sc-if value=\"{{showChoice}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 300px; top: 520px; width: 680px; text-align: center; font-family: Michroma, sans-serif; font-size: 10px; letter-spacing: 3px; font-weight: 700; color: #FFE7A0; text-shadow: 0 1px 6px #05060E; pointer-events: none\">WHERE DOES IT GO?</div>\n    <div style=\"position: absolute; left: 300px; top: 544px; width: 680px; display: flex; justify-content: center; gap: 10px\">\n      <button class=\"buy\" aria-label=\"Use it\" onClick=\"{{tap0}}\" style=\"height: 56px; min-width: 150px; padding: 0 16px; border-radius: 15px; font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 rgba(0,0,0,.45); {{useStyle}}\">{{useText}}<div style=\"font-family: Figtree, sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0; margin-top: 4px\">{{useSub}}</div></button>\n      <button class=\"buy\" aria-label=\"Put it in stash 1\" onClick=\"{{stash1}}\" style=\"height: 56px; min-width: 150px; padding: 0 18px; border-radius: 15px; font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 rgba(0,0,0,.45); {{st1Style}}\">{{st1Text}}<div style=\"font-family: Figtree, sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0; margin-top: 4px\">{{st1Sub}}</div></button>\n      <button class=\"buy\" aria-label=\"Put it in stash 2\" onClick=\"{{stash2}}\" style=\"height: 56px; min-width: 150px; padding: 0 18px; border-radius: 15px; font-family: 'Luckiest Guy', cursive; font-size: 20px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 rgba(0,0,0,.45); {{st2Style}}\">{{st2Text}}<div style=\"font-family: Figtree, sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0; margin-top: 4px\">{{st2Sub}}</div></button>\n      <button class=\"buy\" aria-label=\"Let it go\" onClick=\"{{letGo}}\" style=\"height: 56px; min-width: 130px; padding: 0 16px; border-radius: 15px; font-family: 'Luckiest Guy', cursive; font-size: 17px; line-height: 1; letter-spacing: 1px; box-shadow: 0 6px 0 rgba(0,0,0,.45); {{goStyle}}\">{{goText}}<div style=\"font-family: Figtree, sans-serif; font-size: 10px; font-weight: 800; letter-spacing: 0; margin-top: 4px\">{{goSub}}</div></button>\n    </div>\n  </sc-if>\n  <div style=\"position: absolute; left: 300px; top: 632px; width: 680px; display: flex; justify-content: center; align-items: center; gap: 10px; pointer-events: none; {{pityStyle}}\">\n    <div style=\"font-family: Michroma, sans-serif; font-size: 8.5px; letter-spacing: 2px; font-weight: 700; white-space: nowrap; {{pityTextStyle}}\">{{pityLine}}</div>\n    <div style=\"width: 190px; height: 8px; border-radius: 4px; background: rgba(160,185,230,.16)\"><div style=\"height: 8px; border-radius: 4px; {{pityFill}}\"></div></div>\n  </div>\n\n  <!-- let one go by mistake? take it back -->\n  <sc-if value=\"{{showUndo}}\" hint-placeholder-val=\"{{ false }}\">\n    <button class=\"buy\" aria-label=\"Take it back\" onClick=\"{{undo}}\" style=\"position: absolute; left: 470px; top: 490px; width: 340px; height: 34px; border-radius: 12px; background: rgba(10,14,30,.94); color: #EEF2F8; border: 1.5px solid #7BF0A4; font-size: 12px; font-weight: 800; box-shadow: 0 6px 18px rgba(0,0,0,.5)\">{{undoText}} <span style=\"color: #7BF0A4; font-family: 'Luckiest Guy', cursive; font-size: 14px; letter-spacing: 1px; margin-left: 6px\">TAKE IT BACK</span></button>\n  </sc-if>\n  <sc-if value=\"{{showTip}}\" hint-placeholder-val=\"{{ false }}\">\n    <div style=\"position: absolute; left: 300px; top: 496px; width: 680px; text-align: center; font-size: 12px; font-weight: 800; color: #FFE7A0; text-shadow: 0 1px 6px #05060E; pointer-events: none\">{{tipText}}</div>\n  </sc-if>\n\n  </div>\n\n  <div style=\"position: absolute; inset: 0; background: #fff; pointer-events: none; {{flash}}\"></div>\n\n</div>", "props": {"nextRoll": "by the odds", "newPlayer": false, "stash2": false, "lite": false, "sound": true}, make: function () { return (class Component extends DCLogic {
  setup() {
    if (this.ready) return;
    this.ready = true;
    this.A = {"fruits": "assets/ac13ad9727e135ea8bd12af5ce4caa02.webp", "icons": "assets/790ce3ede204b6daab6bcddc4384a3cb.webp", "blank": "assets/bd20ccc910100bce70599f2fba824d77.webp", "glow": "assets/f45b22cb697c78f05a0f9a2e36ca1e81.webp", "fx_fire": "assets/a29b56ae51457cc0c8ecee9c382a1dfa.webp", "fx_sun": "assets/8dde5acb7e197890ad39f3c4ba94d150.webp", "fx_dark": "assets/9d16b0294001872ff8af0407bc485cc5.webp", "fx_mist": "assets/c8cdc47d0bcb105f01ee21dfb0f4ab62.webp", "meta": {"bomb": [318, 309, 315, 452], "flower": [330, 352, 422, 343], "ice": [310, 330, 455, 471], "flame": [325, 274, 292, 485], "darkness": [319, 342, 544, 387], "lightning": [320, 286, 529, 509], "sungod": [320, 326, 521, 515]}, "sfx": {"ui_tap": "assets/s_tap.wav", "roll_start": "assets/baf9b9db33f2ca6cec6f0d68632b568c.webm", "ring_lock": "assets/19c0841721af5a66946ddfa4a68c110a.webm", "hum": "assets/056e52f72cf1fe20faf1d516ed577901.webm", "reveal_low": "assets/14705d687f15988be0969ec1569402db.webm", "ding": "assets/s_plink.wav", "reveal_rare": "assets/f9ae34ff0b201cb7f09998491b7d7579.webm", "reveal_epic": "assets/288e281cdb64355c546a5e8f139d47ce.webm", "reveal_legend": "assets/fd1c7003b07ea1b4bf6ffbe25e432974.webm", "reveal_mythic": "assets/82a17d9ea473e30f67d25e691c9968d8.webm", "heartbeat": "assets/e5694d457665304990e481f90dc13419.webm", "cut": "assets/109d65033d55efddd508afac789c53b5.webm", "morph": "assets/a92f05cc1f5cd299fd8910bf92b2b3bc.webm", "ignite": "assets/40a4bd79c1891753441012c654666497.webm", "drum": "assets/ef3de6587636a210467fc978b1b9c66b.webm", "hit": "assets/a815fcae6123424c7a4be92853f7abfd.webm", "glory": "assets/32776c6c6b6c96808744ca93243b4e25.webm", "el_bomb": "assets/c9983841b68bd73b4f2d660db26509fe.webm", "el_flower": "assets/15a57d470a8b0e69b533e8eef711defe.webm", "el_ice": "assets/b733e8bc225f786d3bad4c983803b966.webm", "el_fire": "assets/55af862b49462bb37e90f60ec98629e5.webm", "el_dark": "assets/4c0eb281f1afc523893f70f754f0f9f2.webm", "el_bolt": "assets/6d3ba0d840c3e9830a9fd12e88a05c9f.webm", "stash": "assets/6b106dad710eb77f584c082080c92661.webm", "eat": "assets/c0c31991eb671834379c2f21d3e1515c.webm", "power": "assets/48ba821a1f19502f5afad0b64625741a.webm", "letgo": "assets/415caa1e26ae302b8d9c88b70d0476b5.webm", "unlock": "assets/fbdfac9df0440b0785bf552aebe831ce.webm", "coins": "assets/s_pour.mp3", "luck_on": "assets/3b9cacf1e61941fa3be21c5dca1f574f.webm", "slam": "assets/051db2db4dbd300d92311e7986107b51.webm", "horn": "assets/4ddce63459683a1c630ee3cf141c4494.webm", "music": "assets/87c6add741a2d5185c1d5cb78ac78cfd.webm", "fanfare": "assets/aa56bee6cee687bb2303c230f8602f69.webm", "plop": "assets/c2ced6a455e55b03c671ca1d59e2a27d.webm", "splash": "assets/331db5bfe2e0a67d085fd2e92a500f5c.webm", "reel": "assets/0212d80df011e89ea62dbd9abda3ea00.webm", "cast": "assets/4c3060098281ce6c85df9f101e3668f5.webm"}};
    var hex = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    // rarities, rarest last: word, colour, chance in percent (the game's Pools.RarityRates)
    this.R = [['COMMON', '#AAB2BE', 53.9], ['UNCOMMON', '#50D76E', 25], ['RARE', '#3C96FF', 14], ['EPIC', '#AF5AFF', 5], ['LEGENDARY', '#FFB428', 1.5], ['MYTHICAL', '#FF3C6E', 0.5], ['SECRET', '#FFFFFF', 0.1]];
    this.RF = this.R.map(function (r) { return hex(r[1]); });
    this.ringCols = new Float32Array(21); for (var q = 0; q < 7; q++) this.ringCols.set(this.RF[q], q * 3);
    // one fruit per rarity, with its real stats, moves and passive from the game (docs/game/catalogs/rollables.md)
    this.items = [
      { key: 'bomb', name: 'Bomb Fruit', r: 0, dmg: 12, el: 'bomb', stats: ['+12% DAMAGE'], moves: [['Bomb Fist', 'B', 130, 'No cooldown'], ['Detonate', 'P', 200, 'Burns for 3 turns']] },
      { key: 'flower', name: 'Flower Fruit', r: 1, dmg: 22, el: 'flower', stats: ['+22% DAMAGE', '+6 ANTI-DODGE'], moves: [['Clutch', 'B', 140, 'No cooldown'], ['Seis Fleur', 'S', 155, 'Exposes for 3 turns'], ['Mil Fleur Stomp', 'P', 240, '+35% against Exposed']] },
      { key: 'ice', name: 'Ice Fruit', r: 2, dmg: 36, el: 'ice', stats: ['+36% DAMAGE', '+10% DODGE'], moves: [['Ice Lance', 'S', 190, 'Bleeds for 3 turns'], ['Frozen Field', 'S', 0, 'Bleed and Slow'], ['Glacial Rush', 'P', 270, '+35% against Slowed or Bleeding']] },
      { key: 'flame', name: 'Flame Fruit', r: 3, dmg: 58, el: 'fire', stats: ['+58% DAMAGE', '+10% CRIT'], moves: [['Flame Fist', 'S', 320, 'Burns for 3 turns'], ['Flame Pillar', 'S', 0, 'A burn that lasts 5 turns'], ['Inferno', 'P', 385, 'Burn and Expose at once'], ['Burning Will', 'P', 450, 'Costs 12% of your own HP']] },
      { key: 'darkness', name: 'Darkness Fruit', r: 4, dmg: 92, el: 'dark', stats: ['+92% DAMAGE', '+68% HP'], moves: [['Black Hole', 'D', 0, 'Expose, Break and Weaken'], ['Dark Vortex', 'P', 470, '+40% against Exposed or Broken'], ['Liberation', 'P', 490, 'Bleed, Burn and Poison'], ['Blood Pact', 'S', 0, 'Costs 20% HP: every weakness']] },
      { key: 'lightning', name: 'Lightning Fruit: Awakened', r: 5, dmg: 60, el: 'bolt', stats: ['+60% DAMAGE', '+22 SPEED', '+10% CRIT'], moves: [['200M Volt Strike', 'P', 380, 'Stuns for 1 turn'], ['Divine Thunderstrike', 'S', 390, 'Burn and Stun at once'], ['God\'s Mantra', 'D', 0, 'Focused, +20 dodge']], passive: 'LIGHTNING SPEED: you always act first.' },
      { key: 'sungod', name: 'Sun God Fruit', r: 6, dmg: 156, el: 'sun', stats: ['+156% DAMAGE', '+150% HP'], moves: [['Drums of Freedom', 'D', 0, 'Barrier, Regen and Tempo'], ['Power Shift', 'S', 615, '+20 dodge for 3 turns'], ['Sun God\'s Fist', 'P', 725, 'Stun, Bleed and Expose'], ['Drums of Liberation', 'D', 0, 'No debuff can touch you'], ['Gatling', 'P', 800, 'Five punches of 160%']], passive: 'FREEDOM\'S BODY: heal 3% a turn, survive one killing blow.' }
    ];
    this.items.forEach(function (it, i) { it.i = i; });
    this.ROLE = { B: ['BASIC', '#9FB0CC'], S: ['SETUP', '#3CD2C8'], P: ['PAYOFF', '#FFB428'], D: ['DEFENSE', '#7BF0A4'] };
    this.EL = { bomb: ['#FF9A3A', '#3A1A08'], flower: ['#FF8FC0', '#4A1030'], ice: ['#BFE8FF', '#0A3A6A'], fire: ['#FFB03A', '#5A1202'], dark: ['#B06AFF', '#1A0238'], bolt: ['#FFE45A', '#3A2E02'], sun: ['#FFD27A', '#5A2A6A'] };
    this.ELF = {}; for (var k in this.EL) this.ELF[k] = [hex(this.EL[k][0]), hex(this.EL[k][1])];
    this.GROUPS = [6, 5, 6, 9, 8, 6, 2];
    this.base = 8000;
    this.D = [460, 520, 600, 700, 860, 1100, 1300];
    // the Secret's own time in the dark, in seconds from the moment the climb refuses to stop
    this.H = { hb: [0.55, 0.9, 1.7, 2.0], morph: 1.5, ignite: 3.2, drums: [3.2, 3.55, 3.72, 4.1, 4.4, 4.57, 4.8, 4.92, 5.02, 5.1], end: 5.2 };
    var np = this.props.newPlayer === true;
    this.slots = np ? [-1, -1, -1] : [2, 1, -1];
    this.pass2 = this.props.stash2 === true;
    this.found = {}; if (!np) { this.found[0] = 1; this.found[1] = 1; this.found[2] = 1; }
    this.tokens = np ? 1 : 697; this.rollsDone = np ? 0 : 212;
    this.cnt = np ? [0, 0, 0] : [44, 162, 462]; this.cntShown = this.cnt.slice();      // six rolls from a certain Legendary, so the bar under ROLL is hot from the start
    this.singles = np ? [2] : [-1, -1, -1, -1, -1, -1, -1, 6]; this.batches = np ? [] : [[0, 1, 0, 0, 2, 0, 1, 0, 0, 3]];   // set rolls on this board: -1 is the real odds; the eighth single roll is the Secret; the first roll of ten ends Legendary (by pity) over an Epic
    this.count = 1; this.speedMode = 0; this.weakMax = np ? -1 : 1; this.odds = false; this.sel = 0;
    this.stage = 'idle'; this.lots = []; this.L = 0; this.n = 1; this.res = null; this.clock = 0; this.freezeUntil = 0; this.lastReal = 0;
    this.at = 0; this.beatAt = 0; this.beatDur = 1; this.fastf = 1; this.stepAt = -9999; this.burstAt = -9999; this.swapAt = -9999; this.waveAt = -9999; this.waveK = 0; this.beatN = 0;
    this.shake = 0; this.seed = 20261209; this.armed = null; this.undoS = null; this.tip = null; this.isNew = false; this.away = 0;
    this.el = null; this.moodAt = -9999; this.fxList = []; this.boltList = []; this.boltAt = 0; this.placeTo = 0; this.better = false; this.shoutAt = -9999;
    // sound: the lock of each ring climbs a major scale; each rarity's reveal is the one below it plus a new layer (sound, volume, speed, delay in s)
    this.SC = [0.75, 0.84, 0.94, 1, 1.12, 1.26, 1.335]; this.MUSIC = 0.42; this.cues = []; this.auMove = 0; this.auF = {};
    this.TIER = [[['reveal_low', 0.5, 1, 0]], [['reveal_low', 0.5, 1.12, 0], ['ding', 0.3, 1, 0.05]], [['reveal_rare', 0.5, 1, 0]], [['reveal_epic', 0.7, 1, 0]],
      [['reveal_legend', 0.8, 1, 0], ['glory', 0.4, 1, 0.2]], [['reveal_mythic', 0.9, 1, 0], ['horn', 0.4, 1, 0.9]],
      [['hit', 0.9, 1, 0], ['fanfare', 0.85, 1, 0.12], ['luck_on', 0.45, 1, 2.6]]];
    this.auto = false; this.autoN = 0; this.autoAt = 0; this.orbA = 0; this.orbR = 2; this.soloAt = -1; this.pityAt = -9999; this.histAt = -9999; this.musicBackAt = -1; this.hist = np ? [] : [0, 0, 1, 0, 2, 0, 0, 1, 0, 3, 0, 1];
    this.srvUntil = -1; this.srvBuyers = 0; this.srvAt = -9999; this.gp = []; this.next = 0; this.rotY = 0.4; this.rotV = 0.5; this.rotX = 0.10; this.dragging = false;
    var self = this;
    this.tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'].map(function (label, n) { return { label: label, isHome: n === 0, isFight: n === 1, isJobs: n === 2, isRolls: n === 3, isTrain: n === 4, isMore: n === 5, text: 'font-family:Michroma,sans-serif;font-size:9.5px;letter-spacing:2px;color:' + (n === 3 ? '#FFC440' : '#A8B8D2') }; });
    this.onRoll = function (e) { self.grab(e); self.start(); };
    this.onSkip = function () { if (self.stage === 'drop' || self.stage === 'climb') self.fastf = 0.12; };
    this.onTap = [0, 1, 2].map(function (k) { return function (e) { self.grab(e); self.tapCase(k); }; });
    this.onStashTo = [1, 2].map(function (k) { return function () { self.auInit(); self.choose(k); }; });
    var ui = function () { self.auInit(); self.snd('ui_tap', 0.35); };
    this.onN = [1, 3, 5, 10].map(function (n) { return function () { ui(); self.count = n; self.forceUpdate(); }; });
    this.onSpeed = function () { ui(); self.speedMode = (self.speedMode + 1) % 3; self.forceUpdate(); };
    this.onWeak = function () { ui(); self.weakMax = self.weakMax >= 2 ? -1 : self.weakMax + 1; self.forceUpdate(); };
    this.onPower = function () { ui(); self.odds = false; self.forceUpdate(); }; this.onOdds = function () { ui(); self.odds = true; self.forceUpdate(); };
    this.onUseSel = function () { self.useSel(); }; this.onDropSel = function () { self.dropSel(); };
    this.onGo = function () { self.letGo(); }; this.onUndo = function () { self.undo(); };
    this.onLuck = function (e) { self.grab(e); self.srvUntil = Math.max(self.srvUntil, self.clock) + 900000; self.srvBuyers++; self.srvAt = self.clock; self.snd('coins', 0.5); self.snd('luck_on', 0.5, 1, 0.12); self.say('+15 minutes of double luck for everyone on this server.'); };
    this.onAuto = function (e) { self.grab(e); self.snd('ui_tap', 0.35); self.auto = !self.auto; self.autoN = 0; self.autoAt = self.clock; self.forceUpdate(); };
    this.onBuy = [5, 25].map(function (n) { return function (e) { self.grab(e); self.tokens += n; self.snd('coins', 0.5); self.snd('ding', 0.3, 1.2, 0.1); self.say('+' + n + ' Fruit rolls.'); }; });
    this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null);
  }
  rand() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  grab(e) {   // find the 3D canvas once, start the engine, let the player grab the fruit
    if (e) this.auInit();
    if (this.cv && this.cv.isConnected) return;
    var root = e && e.target && e.target.getRootNode ? e.target.getRootNode() : null, cv = null, self = this;
    if (root && root.querySelector) cv = root.querySelector('#gx');
    if (!cv && typeof document !== 'undefined') cv = document.getElementById('gx') || document.querySelector('#gx');
    if (!cv || !cv.getContext) return;
    this.cv = cv; if (this.props.lite === true) { this.glLite = true; cv.width = 960; cv.height = 540; }
    this.glOk = this.glInit(cv); if (cv.addEventListener && !cv.__safe) { cv.__safe = 1; var me = this; cv.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); me.glOk = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', function () { try { me.glOk = me.glInit(cv); } catch (x) { me.glOk = false; } cv.style.visibility = me.glOk ? '' : 'hidden'; }); } if (!this.glOk && cv.style) cv.style.visibility = 'hidden';
    if (cv.addEventListener) {
      cv.addEventListener('pointerdown', function (ev) { self.dragging = true; self.lastX = ev.clientX; self.lastY = ev.clientY; try { cv.setPointerCapture(ev.pointerId); } catch (x) {} });
      cv.addEventListener('pointermove', function (ev) { if (!self.dragging) return; var dx = ev.clientX - self.lastX, dy = ev.clientY - self.lastY; self.lastX = ev.clientX; self.lastY = ev.clientY; self.rotY += dx * 0.012; self.rotV = dx * 0.7; self.rotX = Math.max(-0.5, Math.min(0.6, self.rotX + dy * 0.006)); });
      var up = function () { self.dragging = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    }
  }
    // =====================================================================================================
  // THE LIVE 3D ENGINE (these are methods of the board's Component class; build.py pastes this file into it)
  // A real mesh drawn with WebGL: a plain fruit that morphs into the Devil Fruit, lit by shaders, with bloom,
  // light shafts, a shockwave that bends the picture and colour split on impact. In Roblox the same pictures
  // come from a ViewportFrame mesh or from frames rendered in Blender; nothing here is a video.
  // =====================================================================================================
  glInit(cv) {
    var gl = cv.getContext('webgl', { antialias: true, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) { this.glErr = 'no webgl'; return false; }
    this.gl = gl; this.gw = cv.width; this.gh = cv.height; var self = this;
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { self.glErr = (self.glErr || '') + ' | ' + gl.getShaderInfoLog(s) + ' @@ ' + src.slice(0, 60); } return s; };
    var prog = function (vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision highp float;\n' + fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) self.glErr = (self.glErr || '') + ' | link ' + gl.getProgramInfoLog(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name.replace('[0]', '')] = gl.getUniformLocation(p, info.name); } return { p: p, u: u }; };
    var NOISE = 'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
      'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}' +
      'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}';
    var QUAD = 'attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
    // ---- the room behind the fruit: deep night, the colour of the power, and (for the Sun God) a burning star
    this.pBg = prog(QUAD, NOISE +
      'varying vec2 vUv;uniform float uT,uSun,uDark,uEnergy,uAsp;uniform vec2 uC;uniform vec3 uColA,uColB;' +
      'void main(){vec2 p=(vUv-uC)*vec2(uAsp,1.);float r=length(p),a=atan(p.y,p.x);' +
      'vec3 col=mix(vec3(.030,.045,.11),vec3(.008,.011,.03),smoothstep(0.,.95,r));' +
      'col+=uColB*.55*uEnergy*exp(-r*2.2)+uColA*.10*uEnergy*fbm(p*3.+vec2(0.,-uT*.12))*exp(-r*1.3);' +
      'float sw=fbm(vec2(a*2.4+r*3.-uT*.35,r*5.-uT*.6));' +                               // the star: a disc, a boiling edge, streamers
      'float R=.215+.012*sin(uT*2.);float disc=smoothstep(R+.012,R-.012,r);' +
      'float cor=exp(-max(r-R,0.)*(7.-3.5*sw))*(0.55+.9*sw);' +
      'float rays=pow(.5+.5*sin(a*9.+uT*.25+sw*2.),6.)*exp(-max(r-R,0.)*2.4)+pow(.5+.5*sin(a*23.-uT*.4),14.)*exp(-max(r-R,0.)*4.)*.6;' +
      'vec3 hot=mix(vec3(1.,.36,.05),vec3(1.,.80,.42),clamp(cor*.8,0.,1.));float core=smoothstep(R,0.,r);' +
      'col+=uSun*(hot*(cor*.62+rays*.36)+mix(vec3(1.,.42,.06),vec3(1.,.74,.26),core)*disc*1.05);' +
      'col*=1.-uDark;gl_FragColor=vec4(col,1.);}');
    // ---- the dial on the floor: seven rings drawn by maths, in true perspective
    this.pRing = prog('attribute vec2 aP;uniform mat4 uVP;uniform float uY,uS;varying vec2 vP;void main(){vP=aP*uS;gl_Position=uVP*vec4(aP.x*uS,uY,aP.y*uS,1.);}',
      'varying vec2 vP;uniform float uT,uLit,uPulse,uAll,uFade;uniform vec3 uCols[7];' +
      'void main(){float r=length(vP),a=atan(vP.y,vP.x);vec3 col=vec3(0.);' +
      'for(int i=0;i<7;i++){float fi=float(i);float R=1.25+fi*.34;float on=step(fi,uLit+.01);' +
      'float w=.012+.010*on;float line=smoothstep(w,0.,abs(r-R));' +
      'float dash=step(.5,fract(a*(3.+fi)/6.2832*4.+uT*(.10+.03*fi)*(mod(fi,2.)<.5?1.:-1.)));' +
      'float glow=exp(-abs(r-R)*(on>.5?16.:60.));' +
      'vec3 c=mix(vec3(1.,.78,.26)*.22,uCols[i],on);if(uAll>.5)c=mix(c,vec3(1.,.93,.72),.75);' +
      'col+=c*(line*(on>.5?1.6:.5*(.4+.6*dash))+glow*(on>.5?.55+.9*uPulse*step(abs(fi-uLit),.5):.04));}' +
      'float tick=smoothstep(.006,0.,abs(fract(a/6.2832*72.)-.5)-.47)*smoothstep(.06,0.,abs(r-3.62));col+=vec3(1.,.78,.26)*tick*.35;' +
      'gl_FragColor=vec4(col*uFade*smoothstep(4.2,3.4,r),1.);}');
    // ---- the fruit: one mesh, two shapes. uMorph blends the plain fruit into the Devil Fruit; uTake is the front of the glowing veins
    this.pFruit = prog(
      'attribute vec3 aDir;attribute vec4 aSw;attribute vec3 aN1;uniform mat4 uVP,uM;uniform float uMorph,uTake,uT,uSq0,uSq1;varying vec3 vN,vW;varying vec4 vSw;varying float vMk;varying vec3 vDir;' +
      'void main(){float dim=1.-.20*exp(-pow(acos(clamp(aDir.y,-1.,1.))/.30,2.));' +
      'float h=aSw.y*.060+aSw.x*.050;float mk=clamp(uMorph*2.2-(aDir.y*.5+.5)*1.2,0.,1.);mk=mk*mk*(3.-2.*mk);' +
      'float R=dim*(1.+h*mk);vec3 p=aDir*R;p.y*=mix(uSq0,uSq1,mk);' +
      'vec3 n=normalize(mix(aDir,aN1,mk));vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;vSw=aSw;vMk=mk;vDir=aDir;gl_Position=uVP*w;}',
      'varying vec3 vN,vW;varying vec4 vSw;varying float vMk;varying vec3 vDir;uniform vec3 uEye,uVein,uRim;uniform float uTake,uT,uHot,uSil,uGlow;' +
      'void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);float grad=smoothstep(-.95,.45,vDir.y);' +
      'vec3 plain=mix(vec3(.46,.52,.24),vec3(.70,.66,.34),smoothstep(-.6,.8,vDir.y));' +                                   // an ordinary fruit
      'vec3 body=mix(vec3(.30,.07,.72),mix(vec3(.80,.66,.98),vec3(.99,.98,1.),smoothstep(.5,1.,grad)),smoothstep(0.,.5,grad));' +
      'body=mix(body*.42,body,vSw.y);vec3 gold=vec3(1.,.70,.15);vec3 real=mix(body,gold,vSw.x);vec3 alb=mix(plain,real,vMk);' +
      'vec3 L1=normalize(vec3(-.45,.75,.55)),L2=normalize(vec3(.7,.1,-.6));float d1=max(dot(N,L1),0.)*.9+.25*pow(max(dot(N,L1)*.5+.5,0.),2.);float d2=max(dot(N,L2),0.);' +
      'vec3 H=normalize(L1+V);float sp=pow(max(dot(N,H),0.),90.)*1.4+pow(max(dot(N,H),0.),14.)*.18;float fr=pow(1.-max(dot(N,V),0.),3.);' +
      'vec3 col=alb*(vec3(.10,.11,.18)+d1*vec3(.86,.82,.74)+d2*uRim*.55)+sp*vec3(.8);col=mix(col,vec3(0.),uSil)+fr*uRim*(.30+.9*max(uHot,0.));' +
      'float sweep=vDir.y*.5+.5+.10*sin(vDir.x*9.+vDir.z*7.);float edge=exp(-abs(sweep-uTake)*22.)*step(.001,uTake)*step(uTake,1.3);' +   // the hot front of the takeover
      'float taken=smoothstep(uTake,uTake-.06,sweep);col+=uVein*vSw.x*taken*(.75*uGlow+.15*sin(uT*9.+vDir.y*14.))+uVein*edge*1.5+gold*vSw.x*vMk*.18;' +
      'gl_FragColor=vec4(col,1.);}');
    // ---- soft white things (the Sun God's cloud): spheres shaded as one mass
    this.pPuff = prog('attribute vec3 aP,aN;attribute vec3 aC;uniform mat4 uVP,uM;uniform float uGrow,uT;varying vec3 vN,vW;varying float vK;' +
      'void main(){vec3 c=aC;float wob=1.+.06*sin(uT*1.3+c.x*4.+c.z*3.);vec3 p=c+aP*uGrow*wob;p.y+=.03*sin(uT*.9+c.x*3.);vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*normalize(mix(aN,normalize(vec3(c.x,.9,c.z)),.5));vK=aN.y;gl_Position=uVP*w;}',
      'varying vec3 vN,vW;varying float vK;uniform vec3 uEye,uTint,uBase;uniform float uSil;void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);float d=dot(N,normalize(vec3(-.3,.9,.4)))*.5+.5;d=d*d*(3.-2.*d);float fr=pow(1.-max(dot(N,V),0.),2.);' +
      'vec3 col=mix(vec3(.42,.34,.62),vec3(1.),d)*uBase+fr*uTint*.45;col=mix(col,vec3(0.),uSil);gl_FragColor=vec4(col,1.);}');
    // ---- sparks and motes: points that add light
    this.pPart = prog('attribute vec4 aP;attribute vec4 aC;uniform mat4 uVP;uniform float uPx;varying vec4 vC;void main(){vC=aC;vec4 q=uVP*vec4(aP.xyz,1.);gl_Position=q;gl_PointSize=aP.w*uPx/max(q.w,.1);}',
      'varying vec4 vC;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=smoothstep(.5,0.,r);gl_FragColor=vec4(vC.rgb*vC.a*a*a,1.);}');
    // ---- light that spills: keep the bright parts, blur them, pull shafts out from the star
    this.pBright = prog(QUAD, 'varying vec2 vUv;uniform sampler2D uTex;uniform float uTh;void main(){vec3 c=texture2D(uTex,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(uTh,uTh+.45,l),1.);}');
    this.pBlur = prog(QUAD, 'varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uD;void main(){vec3 c=texture2D(uTex,vUv).rgb*.227;c+=(texture2D(uTex,vUv+uD*1.385).rgb+texture2D(uTex,vUv-uD*1.385).rgb)*.316;c+=(texture2D(uTex,vUv+uD*3.231).rgb+texture2D(uTex,vUv-uD*3.231).rgb)*.070;gl_FragColor=vec4(c,1.);}');
    this.pShaft = prog(QUAD, 'varying vec2 vUv;uniform sampler2D uTex;uniform vec2 uC;uniform float uDen;void main(){vec2 d=(vUv-uC)*uDen/36.;vec2 uv=vUv;vec3 c=vec3(0.);float w=1.;for(int i=0;i<36;i++){uv-=d;c+=texture2D(uTex,uv).rgb*w;w*=.955;}gl_FragColor=vec4(c/30.,1.);}');
    // ---- the last pass: bend, split, glow, grade. uImpact draws the black-and-white hit frames
    this.pOut = prog(QUAD, NOISE + 'varying vec2 vUv;uniform sampler2D uScene,uBloom,uShaft;uniform vec2 uC;uniform float uWave,uWaveA,uAb,uFlash,uT,uBloomK,uShaftK,uImpact,uAsp,uBars,uVig;' +
      'void main(){vec2 p=(vUv-uC)*vec2(uAsp,1.);float r=length(p);vec2 dir=p/max(r,.0001)/vec2(uAsp,1.);' +
      'float ring=exp(-pow((r-uWave)*9.,2.))*uWaveA;vec2 uv=vUv-dir*ring*.05;' +                 // the shockwave pushes the picture outward as it passes
      'float ab=uAb*(.004+r*.02)+ring*.012;vec3 c=vec3(texture2D(uScene,uv+dir*ab).r,texture2D(uScene,uv).g,texture2D(uScene,uv-dir*ab).b);' +
      'c+=texture2D(uBloom,uv).rgb*uBloomK+texture2D(uShaft,uv).rgb*uShaftK;c+=vec3(1.,.95,.85)*ring*.35;' +
      'c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);' +                                               // film curve
      'if(uImpact>.5){float l=dot(c,vec3(.3,.6,.1));float a=atan(p.y,p.x);float ln=step(.62,hash(vec2(floor(a*38.),3.)))*smoothstep(.20,.42,r);float k=max(step(.30,l),ln);c=vec3(uImpact>1.5?1.-k:k);}' +
      'c+=uFlash;c*=1.-uVig*smoothstep(.45,1.05,length((vUv-.5)*vec2(1.25,1.)));c+=(hash(vUv*vec2(1280.,720.)+uT)-.5)*.018;' +
      'c*=step(uBars,vUv.y)*step(vUv.y,1.-uBars);gl_FragColor=vec4(c,1.);}');
    // ---- geometry
    var buf = function (data, tgt) { var b = gl.createBuffer(); gl.bindBuffer(tgt || gl.ARRAY_BUFFER, b); gl.bufferData(tgt || gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
    this.bQuad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    this.ext32 = !!gl.getExtension('OES_element_index_uint'); var m = this.makeFruit(this.glLite ? 64 : this.ext32 ? 118 : 72); this.fruitN = m.idx.length; this.fruitT = m.idx.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; this.bDir = buf(m.dir); this.bSw = buf(m.sw); this.bN1 = buf(m.n1); this.bIdx = buf(m.idx, gl.ELEMENT_ARRAY_BUFFER);
    var ms = this.makeFruit(this.glLite ? 28 : 40); this.sFruitN = ms.idx.length; this.sFruitT = ms.idx.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; this.sDir = buf(ms.dir); this.sSw = buf(ms.sw); this.sN1 = buf(ms.n1); this.sIdx = buf(ms.idx, gl.ELEMENT_ARRAY_BUFFER);   // a light copy of the fruit, for the many small ones of a roll of several
    var st = this.makeStalk(); this.stalkN = st.idx.length; this.bStP = buf(st.p); this.bStN = buf(st.n); this.bStC = buf(st.c); this.bStI = buf(st.idx, gl.ELEMENT_ARRAY_BUFFER);
    var pf = this.makePuffs(); this.puffN = pf.idx.length; this.bPfP = buf(pf.p); this.bPfN = buf(pf.n); this.bPfC = buf(pf.c); this.bPfI = buf(pf.idx, gl.ELEMENT_ARRAY_BUFFER);
    this.MAXP = 2600; this.pArr = new Float32Array(this.MAXP * 8); this.bPart = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferData(gl.ARRAY_BUFFER, this.pArr, gl.DYNAMIC_DRAW);
    // ---- targets to draw into
    var fbo = function (w, h, depth) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (depth) { var rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); }
      return { f: f, t: t, w: w, h: h }; };
    this.fScene = fbo(this.gw, this.gh, true); this.fA = fbo(this.gw / 2, this.gh / 2); this.fB = fbo(this.gw / 2, this.gh / 2); this.fC = fbo(this.gw / 4, this.gh / 4); this.fD = fbo(this.gw / 4, this.gh / 4); this.fS = fbo(this.gw / 2, this.gh / 2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return !this.glErr;
  }
  // a sphere made from a cube, with the swirl pattern of a Devil Fruit worked out for every point
  makeFruit(N) {
    var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(4242);
    var nc = 34, C = [], spin = [], off = [];
    for (var i = 0; i < nc; i++) { var ph = Math.acos(1 - 2 * (i + 0.5) / nc), th = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5); var x = Math.cos(th) * Math.sin(ph) + (rnd() - 0.5) * 0.16, y = Math.cos(ph) + (rnd() - 0.5) * 0.16, z = Math.sin(th) * Math.sin(ph) + (rnd() - 0.5) * 0.16, l = Math.hypot(x, y, z); C.push([x / l, y / l, z / l]); spin.push(rnd() < 0.5 ? -1 : 1); off.push(rnd()); }
    var sm = function (a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    var field = function (d) {     // ridge (the raised spiral), dome (the bump of the cell)
      var b1 = -2, b2 = -2, c1 = 0;
      for (var k = 0; k < nc; k++) { var dt = d[0] * C[k][0] + d[1] * C[k][1] + d[2] * C[k][2]; if (dt > b1) { b2 = b1; b1 = dt; c1 = k; } else if (dt > b2) b2 = dt; }
      var a1 = Math.acos(Math.min(1, b1)), a2 = Math.acos(Math.min(1, b2)), rho = a1 / (0.5 * (a1 + a2) + 1e-6), c = C[c1];
      var up = Math.abs(c[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0], T = [up[1] * c[2] - up[2] * c[1], up[2] * c[0] - up[0] * c[2], up[0] * c[1] - up[1] * c[0]], tl = Math.hypot(T[0], T[1], T[2]); T = [T[0] / tl, T[1] / tl, T[2] / tl];
      var B = [c[1] * T[2] - c[2] * T[1], c[2] * T[0] - c[0] * T[2], c[0] * T[1] - c[1] * T[0]];
      var ang = Math.atan2(d[0] * B[0] + d[1] * B[1] + d[2] * B[2], d[0] * T[0] + d[1] * T[1] + d[2] * T[2]);
      var phase = spin[c1] * ang / 6.2832 + 1.9 * Math.pow(Math.min(rho, 2), 0.85) + off[c1];
      var ridge = sm(0.5, 0.93, 0.5 + 0.5 * Math.cos(6.2832 * phase)); ridge = Math.min(1, ridge * sm(1.0, 0.70, rho) + sm(0.11, 0.05, rho));
      return [ridge, Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(rho, 1), 2.4)))];
    };
    var shape = function (d, f) { var top = Math.acos(Math.max(-1, Math.min(1, d[1]))), dim = 1 - 0.20 * Math.exp(-Math.pow(top / 0.30, 2)), R = dim * (1 + f[1] * 0.060 + f[0] * 0.050); return [d[0] * R, d[1] * R * 0.96, d[2] * R]; };
    var dirOf = function (face, u, v) { var a = u * 2 - 1, b = v * 2 - 1, p = [[1, b, -a], [-1, b, a], [a, 1, -b], [a, -1, b], [a, b, 1], [-a, b, -1]][face], l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; };
    var V = (N + 1) * (N + 1) * 6, dir = new Float32Array(V * 3), sw = new Float32Array(V * 4), n1 = new Float32Array(V * 3), idx = V > 65535 ? new Uint32Array(N * N * 36) : new Uint16Array(N * N * 36), e = 1 / N * 0.5, q = 0, w = 0;
    for (var f = 0; f < 6; f++) for (var j = 0; j <= N; j++) for (var i2 = 0; i2 <= N; i2++) {
      var u = i2 / N, v = j / N, d = dirOf(f, u, v), fd = field(d), o = q * 3;
      dir[o] = d[0]; dir[o + 1] = d[1]; dir[o + 2] = d[2]; sw[q * 4] = fd[0]; sw[q * 4 + 1] = fd[1]; sw[q * 4 + 2] = u; sw[q * 4 + 3] = v;
      var du = dirOf(f, u + e, v), dv = dirOf(f, u, v + e), p0 = shape(d, fd), pu = shape(du, field(du)), pv = shape(dv, field(dv));   // the true shape's normal, from two nearby points
      var ax = pu[0] - p0[0], ay = pu[1] - p0[1], az = pu[2] - p0[2], bx = pv[0] - p0[0], by = pv[1] - p0[1], bz = pv[2] - p0[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, nl = Math.hypot(nx, ny, nz) || 1;
      if (nx * d[0] + ny * d[1] + nz * d[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      n1[o] = nx / nl; n1[o + 1] = ny / nl; n1[o + 2] = nz / nl; q++;
    }
    for (var f2 = 0; f2 < 6; f2++) for (var j2 = 0; j2 < N; j2++) for (var i3 = 0; i3 < N; i3++) { var a0 = f2 * (N + 1) * (N + 1) + j2 * (N + 1) + i3, b0 = a0 + 1, c0 = a0 + N + 1, d0 = c0 + 1; idx[w++] = a0; idx[w++] = b0; idx[w++] = c0; idx[w++] = b0; idx[w++] = d0; idx[w++] = c0; }
    return { dir: dir, sw: sw, n1: n1, idx: idx };
  }
  makeStalk() {   // the curly stalk: a tube along a line that rises and then spirals in
    var pts = [], i, k, seg = 70, ring = 10;
    for (i = 0; i <= seg; i++) { var t = i / seg, x, y, z, r = 0.085 * (1 - 0.5 * t);
      if (t < 0.3) { var s = t / 0.3; x = 0.02 * s * 7; y = 0.80 + 0.46 * s; z = 0; }
      else { var s2 = (t - 0.3) / 0.7, a = Math.PI + s2 * Math.PI * 3.1, rr = 0.25 * (1 - 0.72 * s2); x = 0.14 + 0.25 + rr * Math.cos(a); y = 0.80 + 0.46 * 0.98 - rr * Math.sin(a) + 0.02; z = 0.10 * s2; }
      pts.push([x, y, z, r]); }
    var P = [], Nn = [], Cc = [], I = [];
    for (i = 0; i <= seg; i++) { var p = pts[i], a1 = pts[Math.min(seg, i + 1)], a0 = pts[Math.max(0, i - 1)], tx = a1[0] - a0[0], ty = a1[1] - a0[1], tz = a1[2] - a0[2], tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
      var ux = -ty, uy = tx, uz = 0, ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; var vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
      for (k = 0; k < ring; k++) { var an = k / ring * 6.2832, cx = Math.cos(an), sx = Math.sin(an), nx = ux * cx + vx * sx, ny = uy * cx + vy * sx, nz = uz * cx + vz * sx; P.push(p[0] + nx * p[3], p[1] + ny * p[3], p[2] + nz * p[3]); Nn.push(nx, ny, nz); Cc.push(i / seg, 0, 0); } }
    for (i = 0; i < seg; i++) for (k = 0; k < ring; k++) { var a = i * ring + k, b = i * ring + (k + 1) % ring, c = a + ring, d = b + ring; I.push(a, b, c, b, d, c); }
    return { p: new Float32Array(P), n: new Float32Array(Nn), c: new Float32Array(Cc), idx: new Uint16Array(I) };
  }
  makePuffs() {   // the cloud: a ring of soft spheres round the fruit's shoulders, each vertex remembers the centre of its sphere
    var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(77), P = [], Nn = [], Cc = [], I = [], base = 0, la = 8, lo = 12;
    for (var b = 0; b < 52; b++) { var topRow = b >= 34, a = (topRow ? (b - 34) / 18 : b / 34) * 6.2832 + (rnd() - 0.5) * 0.25, rr = (topRow ? 0.90 : 1.0) + (rnd() - 0.5) * 0.12, cx = rr * Math.cos(a), cz = rr * Math.sin(a), cy = (topRow ? 0.60 : 0.40) + 0.07 * Math.sin(a * 3) + (rnd() - 0.5) * 0.10, r = topRow ? 0.13 + rnd() * 0.12 : 0.17 + rnd() * 0.20;
      for (var i = 0; i <= la; i++) for (var j = 0; j <= lo; j++) { var t = i / la * Math.PI, p = j / lo * 6.2832, nx = Math.sin(t) * Math.cos(p), ny = Math.cos(t), nz = Math.sin(t) * Math.sin(p); P.push(nx * r, ny * r * 0.82, nz * r); Nn.push(nx, ny, nz); Cc.push(cx, cy, cz); }
      for (var i2 = 0; i2 < la; i2++) for (var j2 = 0; j2 < lo; j2++) { var q = base + i2 * (lo + 1) + j2; I.push(q, q + 1, q + lo + 1, q + 1, q + lo + 2, q + lo + 1); }
      base += (la + 1) * (lo + 1); }
    return { p: new Float32Array(P), n: new Float32Array(Nn), c: new Float32Array(Cc), idx: new Uint16Array(I) };
  }
  // ---- small matrix kit
  m4mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }
  m4persp(fov, asp, n, f) { var t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
  m4look(e, c) { var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], zl = Math.hypot(zx, zy, zz); zx /= zl; zy /= zl; zz /= zl; var xx = zz, xz = -zx, xl = Math.hypot(xx, xz) || 1; xx /= xl; xz /= xl; var yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    return new Float32Array([xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]); }
  m4model(ry, rx, s, tx, ty, tz) { var cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx); return new Float32Array([cy * s, sx * sy * s, -cx * sy * s, 0, 0, cx * s, sx * s, 0, sy * s, -sx * cy * s, cx * cy * s, 0, tx, ty, tz, 1]); }
  // ---- one picture. S holds everything the timeline decided for this instant
  glFrame(S) {
    var gl = this.gl, W = this.gw, H = this.gh, self = this, asp = W / H;
    var eye = [S.shake[0] * 0.02, 0.55 + S.shake[1] * 0.02, S.dist], ctr = [0, 0.20, 0], VP = this.m4mul(this.m4persp(S.fov, asp, 0.5, 80), this.m4look(eye, ctr)); for (var sy = 0; sy < 4; sy++) VP[sy * 4 + 1] += (S.shiftY || 0) * VP[sy * 4 + 3];
    var M = this.m4model(S.rotY, S.rotX, S.scale, 0, S.lift, 0);
    // where the fruit's heart lands on the screen (0..1): the star sits there, the shockwave starts there
    var cx4 = [VP[4] * (S.lift + 0.1) + VP[12], VP[5] * (S.lift + 0.1) + VP[13], 0, VP[7] * (S.lift + 0.1) + VP[15]], scr = [cx4[0] / cx4[3] * 0.5 + 0.5, cx4[1] / cx4[3] * 0.5 + 0.5];
    var use = function (pr) { gl.useProgram(pr.p); return pr.u; };
    var attr = function (pr, name, b, n, stride, offs) { var l = gl.getAttribLocation(pr.p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride || 0, offs || 0); };
    var quad = function (pr) { attr(pr, 'aP', self.bQuad, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    var tex = function (u, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); };
    for (var i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
    // ---------- the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fScene.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    var u = use(this.pBg); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uSun, S.sun); gl.uniform1f(u.uDark, S.dark); gl.uniform1f(u.uEnergy, S.energy); gl.uniform1f(u.uAsp, asp); gl.uniform2f(u.uC, scr[0], scr[1]); gl.uniform3fv(u.uColA, S.colA); gl.uniform3fv(u.uColB, S.colB); quad(this.pBg);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    u = use(this.pRing); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uY, -1.18); gl.uniform1f(u.uS, 4.3); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uLit, S.lit); gl.uniform1f(u.uPulse, S.pulse); gl.uniform1f(u.uAll, S.allGold); gl.uniform1f(u.uFade, S.ringFade); gl.uniform3fv(u.uCols, S.ringCols); quad(this.pRing);
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    if (S.fruit > 0) {
      u = use(this.pFruit); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1f(u.uMorph, S.morph); gl.uniform1f(u.uTake, S.take); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uSq0, 0.93); gl.uniform1f(u.uSq1, 0.96);
      gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uVein, S.vein); gl.uniform3fv(u.uRim, S.rim); gl.uniform1f(u.uHot, S.hot); gl.uniform1f(u.uSil, S.sil); gl.uniform1f(u.uGlow, S.glow);
      attr(this.pFruit, 'aDir', this.bDir, 3); attr(this.pFruit, 'aSw', this.bSw, 4); attr(this.pFruit, 'aN1', this.bN1, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bIdx); gl.drawElements(gl.TRIANGLES, this.fruitN, this.fruitT, 0);
      for (var k = 0; k < 8; k++) gl.disableVertexAttribArray(k);
      u = use(this.pPuff);                                               // the stalk uses the soft shader too, tinted
      gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1f(u.uGrow, 1); gl.uniform1f(u.uT, 0); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uTint, S.morph > 0.5 ? [1.0, 0.6, 0.1] : [0.2, 0.14, 0.06]); gl.uniform3fv(u.uBase, S.morph > 0.5 ? [1.0, 0.70, 0.18] : [0.34, 0.24, 0.12]); gl.uniform1f(u.uSil, S.sil);
      attr(this.pPuff, 'aP', this.bStP, 3); attr(this.pPuff, 'aN', this.bStN, 3); var lc = gl.getAttribLocation(this.pPuff.p, 'aC'); if (lc >= 0) { gl.disableVertexAttribArray(lc); gl.vertexAttrib3f(lc, 0, 0, 0); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bStI); gl.drawElements(gl.TRIANGLES, this.stalkN, gl.UNSIGNED_SHORT, 0);
      if (S.cloud > 0.01) { gl.uniform1f(u.uGrow, S.cloud); gl.uniform1f(u.uT, S.t); gl.uniform3fv(u.uTint, [1.0, 0.80, 0.50]); gl.uniform3fv(u.uBase, [1, 1, 1]); gl.uniform1f(u.uSil, S.sil);
        attr(this.pPuff, 'aP', this.bPfP, 3); attr(this.pPuff, 'aN', this.bPfN, 3); attr(this.pPuff, 'aC', this.bPfC, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bPfI); gl.drawElements(gl.TRIANGLES, this.puffN, gl.UNSIGNED_SHORT, 0); }
      for (var k2 = 0; k2 < 8; k2++) gl.disableVertexAttribArray(k2);
    }
    if (S.orb && S.orb.length) {                                         // a roll of several: the small ones circling the dial
      var Ms = S.orb.map(function (o) { return self.m4model(o.ry, 0.12, o.s, o.x, o.y, o.z); });
      u = use(this.pFruit); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uMorph, 0); gl.uniform1f(u.uT, S.t); gl.uniform1f(u.uSq0, 0.93); gl.uniform1f(u.uSq1, 0.96); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uSil, 0);
      attr(this.pFruit, 'aDir', this.sDir, 3); attr(this.pFruit, 'aSw', this.sSw, 4); attr(this.pFruit, 'aN1', this.sN1, 3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.sIdx);
      for (var oi = 0; oi < Ms.length; oi++) { var ob = S.orb[oi]; gl.uniformMatrix4fv(u.uM, false, Ms[oi]); gl.uniform1f(u.uTake, ob.take); gl.uniform3fv(u.uVein, ob.col); gl.uniform3fv(u.uRim, ob.col); gl.uniform1f(u.uHot, ob.hot); gl.uniform1f(u.uGlow, ob.glow); gl.drawElements(gl.TRIANGLES, this.sFruitN, this.sFruitT, 0); }
      for (var k3 = 0; k3 < 8; k3++) gl.disableVertexAttribArray(k3);
      u = use(this.pPuff); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uGrow, 1); gl.uniform1f(u.uT, 0); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uTint, [0.2, 0.14, 0.06]); gl.uniform3fv(u.uBase, [0.34, 0.24, 0.12]); gl.uniform1f(u.uSil, 0);
      attr(this.pPuff, 'aP', this.bStP, 3); attr(this.pPuff, 'aN', this.bStN, 3); var lc2 = gl.getAttribLocation(this.pPuff.p, 'aC'); if (lc2 >= 0) { gl.disableVertexAttribArray(lc2); gl.vertexAttrib3f(lc2, 0, 0, 0); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bStI);
      for (var oj = 0; oj < Ms.length; oj++) { gl.uniformMatrix4fv(u.uM, false, Ms[oj]); gl.drawElements(gl.TRIANGLES, this.stalkN, gl.UNSIGNED_SHORT, 0); }
      for (var k4 = 0; k4 < 8; k4++) gl.disableVertexAttribArray(k4);
    }
    // sparks
    var n = Math.min(this.MAXP, this.gp ? this.gp.length : 0);
    if (n > 0) { var A = this.pArr; for (var j = 0; j < n; j++) { var p = this.gp[j], f = 1 - p.l / p.m, o = j * 8; A[o] = p.x; A[o + 1] = p.y; A[o + 2] = p.z; A[o + 3] = p.s * (0.4 + 0.6 * f); A[o + 4] = p.c[0]; A[o + 5] = p.c[1]; A[o + 6] = p.c[2]; A[o + 7] = Math.min(1, f * 2) * Math.min(1, p.l * 12) * p.a; }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); u = use(this.pPart); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1f(u.uPx, H * 0.9);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bPart); gl.bufferSubData(gl.ARRAY_BUFFER, 0, A.subarray(0, n * 8)); attr(this.pPart, 'aP', this.bPart, 4, 32, 0); attr(this.pPart, 'aC', this.bPart, 4, 32, 16); gl.drawArrays(gl.POINTS, 0, n); gl.depthMask(true); for (var k3 = 0; k3 < 8; k3++) gl.disableVertexAttribArray(k3); }
    // ---------- light that spills
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    var pass = function (pr, dst, set) { gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.w : W, dst ? dst.h : H); var uu = use(pr); set(uu); quad(pr); };
    pass(this.pBright, this.fA, function (uu) { tex(uu.uTex, 0, self.fScene.t); gl.uniform1f(uu.uTh, 0.78); });
    pass(this.pShaft, this.fS, function (uu) { tex(uu.uTex, 0, self.fA.t); gl.uniform2f(uu.uC, scr[0], scr[1]); gl.uniform1f(uu.uDen, 0.9); });
    pass(this.pBlur, this.fB, function (uu) { tex(uu.uTex, 0, self.fA.t); gl.uniform2f(uu.uD, 2 / W, 0); });
    pass(this.pBlur, this.fA, function (uu) { tex(uu.uTex, 0, self.fB.t); gl.uniform2f(uu.uD, 0, 2 / H); });
    pass(this.pBlur, this.fC, function (uu) { tex(uu.uTex, 0, self.fA.t); gl.uniform2f(uu.uD, 4 / W, 0); });
    pass(this.pBlur, this.fD, function (uu) { tex(uu.uTex, 0, self.fC.t); gl.uniform2f(uu.uD, 0, 4 / H); });
    pass(this.pBlur, this.fC, function (uu) { tex(uu.uTex, 0, self.fD.t); gl.uniform2f(uu.uD, 8 / W, 0); });
    pass(this.pBlur, this.fD, function (uu) { tex(uu.uTex, 0, self.fC.t); gl.uniform2f(uu.uD, 0, 8 / H); });
    // ---------- the picture the player sees
    pass(this.pOut, null, function (uu) { tex(uu.uScene, 0, self.fScene.t); tex(uu.uBloom, 1, self.fD.t); tex(uu.uShaft, 2, self.fS.t); gl.uniform2f(uu.uC, scr[0], scr[1]); gl.uniform1f(uu.uWave, S.wave); gl.uniform1f(uu.uWaveA, S.waveA); gl.uniform1f(uu.uAb, S.ab); gl.uniform1f(uu.uFlash, S.flash); gl.uniform1f(uu.uT, S.t);
      gl.uniform1f(uu.uBloomK, S.bloom); gl.uniform1f(uu.uShaftK, S.shaft); gl.uniform1f(uu.uImpact, S.impact); gl.uniform1f(uu.uAsp, asp); gl.uniform1f(uu.uBars, S.bars); gl.uniform1f(uu.uVig, S.vig); });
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

  hitOf(it) { var top = 100; it.moves.forEach(function (m) { if (m[2] > top) top = m[2]; }); return this.base * (1 + it.dmg / 100) * top / 100; }
  fmt(v) { return v >= 1000 ? (v / 1000).toFixed(1) + 'K' : String(Math.round(v)); }
  srvOn() { return this.srvUntil > this.clock; }
  script(n) { var v = n === 1 && this.singles.length ? this.singles.shift() : -1; return v >= 0 ? v : this.draw(); }      // a set roll on this board, or the real odds
  popDur() { return this.auto ? 0.52 : this.n > 1 ? 1.5 : 0.9; }                                                           // how long a weak result stays before it is gone, in seconds
  orbP(l) { var a = l.a0 + this.orbA, R = this.orbR; return [Math.cos(a) * R, 0.02 - Math.sin(a) * R * 0.27 + 0.05 * Math.sin(a * 2 + l.a0), Math.sin(a) * R * 0.6]; }      // where one of a roll of several circles the dial
  luck() { var n = this.rollsDone; return n >= 200 ? 3 : n >= 130 ? 2.5 : n >= 80 ? 2 : n >= 40 ? 1.5 : 1; }    // your own luck: the game's table
  rates(srv) {   // the game's own rule: Rare to Legendary x luck, Uncommon half of the bonus, Mythical a quarter, the rest renormalised
    var m = this.luck(), a = this.R.map(function (r) { return r[2]; });
    if (m > 1) { a[2] *= m; a[3] *= m; a[4] *= m; a[1] *= 1 + (m - 1) * 0.5; a[5] *= 1 + (m - 1) * 0.25; }
    a[0] = Math.max(1, 100 - (a[1] + a[2] + a[3] + a[4] + a[5] + a[6]));
    var tot = a.reduce(function (x, y) { return x + y; }, 0); a = a.map(function (x) { return x / tot * 100; });
    // SERVER luck (new, not in the game): doubles the chance of Legendary, Mythical and Secret, taken from Common and Uncommon.
    // The game's own formula above makes a Secret RARER the more luck you have, which no one would pay for.
    if (srv === undefined ? this.srvOn() : srv) { var add = a[4] + a[5] + a[6], low = a[0] + a[1]; a[4] *= 2; a[5] *= 2; a[6] *= 2; a[0] -= add * a[0] / low; a[1] -= add * a[1] / low; }
    return a;
  }
  draw() { var x = this.rand() * 100, acc = 0, a = this.rates(); for (var i = 0; i < 7; i++) { acc += a[i]; if (x < acc) return i; } return 0; }
  count1(r) {
    if (this.cnt[2] + 1 >= 500) r = 6; else if (this.cnt[1] + 1 >= 200) r = Math.max(r, 5); else if (this.cnt[0] + 1 >= 50) r = Math.max(r, 4);
    this.cnt = [r >= 4 ? 0 : this.cnt[0] + 1, r >= 5 ? 0 : this.cnt[1] + 1, r >= 6 ? 0 : this.cnt[2] + 1]; this.rollsDone++;
    return r;
  }
  setMood(el) {
    if (el === this.el) return;
    this.el = el; this.moodAt = this.clock; this.boltList = [];
    var P = { flower: ['fxfall', 16, ['#FF8FC0', '#FFD0E4', '#FF5FA0'], 10, 1], ice: ['fxfall', 26, ['#FFFFFF', '#CFEAFF'], 4, 0], fire: ['fxrise', 26, ['#FFD25A', '#FF7A1E', '#FFF1B0'], 4, 0], dark: ['fxin', 24, ['#B06AFF', '#6A2ACF', '#E0B8FF'], 4, 0] }[el];
    var out = [];
    if (P) for (var i = 0; i < P[1]; i++) {
      var col = P[2][i % P[2].length], sz = P[3] * (0.6 + this.rand() * 0.9), dur = (P[0] === 'fxin' ? 2.2 : 5) + this.rand() * 4, off = this.rand() * dur, wrap, o = (0.35 + this.rand() * 0.55).toFixed(2);
      if (P[0] === 'fxin') { var a = this.rand() * 6.283, rr = 260 + this.rand() * 170; wrap = 'left:640px;top:310px;--x:' + (rr * Math.cos(a)).toFixed(0) + 'px;--y:' + (rr * 0.62 * Math.sin(a)).toFixed(0) + 'px;--o:' + o + ';animation:fxin ' + dur.toFixed(2) + 's ease-in -' + off.toFixed(2) + 's infinite'; }
      else wrap = 'left:' + (300 + this.rand() * 680).toFixed(0) + 'px;top:' + (P[0] === 'fxrise' ? 600 : -20) + 'px;--x:' + ((this.rand() - 0.5) * 160).toFixed(0) + 'px;--r:' + ((this.rand() - 0.5) * 720).toFixed(0) + 'deg;--o:' + o + ';animation:' + P[0] + ' ' + dur.toFixed(2) + 's linear -' + off.toFixed(2) + 's infinite';
      out.push({ wrap: wrap, dot: 'width:' + (P[4] ? sz * 1.5 : sz).toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;border-radius:' + (P[4] ? '80% 10% 80% 10%' : '50%') + ';background:' + col + ';box-shadow:0 0 ' + (sz * 2).toFixed(0) + 'px ' + col });
    }
    this.fxList = out;
  }
  spark(n, fn) { for (var i = 0; i < n && this.gp.length < 2500; i++) this.gp.push(fn(i)); }
  start() {
    if (this.stage !== 'idle' && this.stage !== 'pop') return;
    if (this.tokens < 1) { this.auto = false; return; }
    var n = Math.min(this.count, this.tokens), forced = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'].indexOf(this.props.nextRoll), res = [], batch = n > 1 && this.batches.length ? this.batches.shift() : null;
    this.tokens -= n; this.n = n;
    for (var i = 0; i < n; i++) { var r = batch && i < batch.length ? batch[i] : this.script(n); if (forced >= 0 && i === n - 1) r = forced; res.push(this.count1(r)); }
    var best = 0; res.forEach(function (r, i) { if (r > res[best]) best = i; });
    var j = 0; this.lots = res.map(function (r, i) { return { r: r, main: i === best, open: false, openAt: 0, j: i === best ? -1 : j++, a0: i / n * 6.2832 }; });
    this.res = this.items[res[best]]; this.L = 0; this.stage = 'drop'; this.at = this.clock; this.fastf = Math.min([1, 0.5, 0.12][this.speedMode], this.auto ? 0.5 : 1); this.soloAt = -1; this.orbR = 1.55 + 0.05 * n; if (this.auto) this.autoN += n;
    this.armed = null; this.undoS = null; this.tip = null; this.sel = 0; this.beatN = 0; this.gp = []; this.rotV = 3;
    this.auMove = 0; this.auF = {}; this.snd('roll_start', 0.55); this.loop('hum', 0.10, 0.8, 0.3);
  }
  beat() {
    var c = this.clock, L = this.L, mainR = this.res.r, self = this, r = function () { return self.rand(); };
    if (mainR > L) {
      var opened = 0, cc = this.RF[L]; this.lots.forEach(function (l) { if (!l.open && l.r === L) { l.open = true; l.openAt = c; opened++; var P = self.orbP(l);      // one of a roll of several stops here: it bursts where it was circling
        self.spark(22, function () { var a = r() * 6.283, e = Math.acos(2 * r() - 1), v = 1 + r() * 2.5; return { x: P[0], y: P[1], z: P[2], vx: Math.sin(e) * Math.cos(a) * v, vy: Math.cos(e) * v + 0.6, vz: Math.sin(e) * Math.sin(a) * v, k: 0, dr: 0.10, g: -2.2, s: 0.04 + r() * 0.06, c: cc, a: 1, l: 0, m: 0.35 + r() * 0.35 }; }); } });
      if (opened) this.snd('reveal_low', 0.3, 0.9 + 0.1 * L, 0.02);
      this.L = L + 1; this.stepAt = c; this.shake = 3 + 1.5 * this.L; this.waveAt = c; this.waveK = 0.22 + 0.06 * this.L; this.rotV += 2.5 + this.L;
      this.freezeUntil = performance.now() + (40 + 14 * this.L) * (this.fastf < 0.5 ? 0 : 1);
      var col = this.RF[this.L]; this.spark(60 + 22 * this.L, function () { var a = r() * 6.283, e = (r() - 0.5) * 1.6, d = 2.6 + r() * 1.4; return { x: Math.cos(a) * d, y: 0.2 + e, z: Math.sin(a) * d, k: 1, s: 0.05 + r() * 0.07, c: col, a: 1, l: 0, m: 0.5 + r() * 0.3 }; });
      this.beatAt = c; this.beatDur = this.D[this.L] * this.fastf;
      this.snd('ring_lock', 0.35 + 0.04 * this.L, this.SC[this.L]); this.loop('hum', 0.10 + 0.05 * this.L, 0.8 + 0.12 * this.L);
      if (this.n > 1 && this.soloAt < 0 && this.lots.filter(function (l) { return !l.open; }).length <= 1) this.soloAt = c;      // the last one standing moves to the middle
    } else {
      this.lots.forEach(function (l) { if (!l.open) { l.open = true; l.openAt = c; } }); if (this.soloAt < 0) this.soloAt = c - 450;
      if (mainR >= 5 && this.speedMode < 2) { this.stage = 'hush'; this.at = c; this.hushDur = mainR === 6 ? this.H.end * 1000 : 1500; this.beatN = 0; this.setMood(null);
        this.loop('hum', 0, 1, 0.08); this.loop('music', 0, 1, 0.25); this.musicBackAt = -1; this.snd('cut', mainR === 6 ? 0.6 : 0.4, mainR === 6 ? 1 : 1.2); }      // everything stops: the silence is what makes the hit
      else this.burst();
    }
  }
  burst() {
    var c = this.clock, rr = this.res.r, self = this, r = function () { return self.rand(); };
    this.stage = 'burst'; this.at = c; this.burstAt = c; this.shake = 8 + 3 * rr; this.waveAt = c; this.waveK = 0.4 + 0.1 * rr; this.rotV = rr === 6 ? 22 : 8;
    this.isNew = !this.found[this.res.i]; this.lots.forEach(function (l) { self.found[l.r] = 1; });
    this.setMood(this.res.el); this.resP = this.rates()[rr];      // the odds it was rolled at
    this.loop('hum', 0, 1, 0.06); this.TIER[rr].forEach(function (q) { self.snd(q[0], q[1], q[2], q[3]); });
    this.snd('el_' + this.res.el, 0.4, 1, 0.14);                  // the fruit's own element, on top of its rarity
    if (rr >= 5) this.musicBackAt = c + (rr === 6 ? 9500 : 2500);      // the music stays out while the fanfare plays
    this.lots.forEach(function (l) { self.hist.push(l.r); }); this.hist = this.hist.slice(-12); this.histAt = c; this.cntShown = this.cnt.slice(); this.pityAt = c;      // only now may the strip and the bar show what was rolled
    var cols = rr === 6 ? [[1, 1, 1], [1, 0.91, 0.63], [1, 0.77, 0.25], [1, 0.96, 0.85]] : [this.RF[rr], [1, 1, 1], this.RF[rr]];
    this.spark(160 + 220 * rr, function (i) { var a = r() * 6.283, e = Math.acos(2 * r() - 1), v = 2 + r() * r() * (6 + 1.7 * rr); return { x: 0, y: 0.25, z: 0, vx: Math.sin(e) * Math.cos(a) * v, vy: Math.cos(e) * v * 0.8 + 1, vz: Math.sin(e) * Math.sin(a) * v, k: 0, dr: 0.12, g: -1.6, s: 0.05 + r() * 0.10, c: cols[i % cols.length], a: 1, l: 0, m: 0.6 + r() * (0.8 + 0.15 * rr) }; });
    if (rr >= 5) this.shoutAt = c + 900;
    if (rr === 6) { this.srvUntil = Math.max(this.srvUntil, c) + 300000; this.srvAt = c + 2600; }      // a Secret gives the whole server five minutes of double luck
  }
  live() { return this.stage === 'show' && (this.clock - this.at) / 1000 > (this.res.r >= 5 ? 2.2 : 0.55) + this.res.moves.length * 0.2 + 0.35; }
  arm(key) { var c = this.clock; if (this.armed && this.armed.k === key && c < this.armed.until) { this.armed = null; return true; } this.armed = { k: key, until: c + 3500 }; this.snd('ui_tap', 0.5, 0.6); this.snd('ui_tap', 0.5, 0.6, 0.11); this.forceUpdate(); return false; }
  choose(k) {
    if (!this.live()) return;
    if (k === 2 && !this.pass2) { this.pass2 = true; this.snd('unlock', 0.7); this.snd('coins', 0.5, 1, 0.3); this.say('Stash 2 unlocked. In the game this is the Extra Stash Slot pass.'); return; }
    var cur = this.slots[k];
    if (cur >= 0 && this.items[cur].r >= 2 && !this.arm('p' + k)) return;
    this.slots[k] = this.res.i; this.placeTo = k; this.stage = 'place'; this.at = this.clock; this.armed = null;
    if (k === 0) { this.snd('eat', 0.85); this.snd('power', 0.55, 1, 0.3); } else { this.snd('letgo', 0.4, 1.3); this.snd('stash', 0.75, 1, 0.45); }      // you eat it, or the chest shuts as it lands
    this.undoS = cur >= 0 ? { kind: 'replace', slot: k, was: cur, item: this.res.i, until: this.clock + 8000 } : null;
  }
  letGo() {
    if (!this.live()) return;
    if (this.res.r >= 2 && !this.arm('go')) return;
    this.stage = 'gone'; this.at = this.clock; this.armed = null; this.undoS = { kind: 'gone', item: this.res.i, until: this.clock + 8000 }; this.snd('letgo', 0.6);
  }
  undo() {
    var u = this.undoS; if (!u || this.clock > u.until || (this.stage !== 'idle' && this.stage !== 'pop')) return;
    if (u.kind === 'drop') { this.slots[u.slot] = u.item; this.sel = u.slot; this.setMood(this.items[u.item].el); }
    else { if (u.kind === 'replace') this.slots[u.slot] = u.was; this.res = this.items[u.item]; this.stage = 'show'; this.at = this.clock - 9000; this.n = 1; this.lots = []; this.setMood(this.res.el); }
    this.undoS = null; this.auMove = 99; this.auF = { n: 1, d: 1 }; this.snd('letgo', 0.5, 1.5);
  }
  say(text) { this.tip = { text: text, until: this.clock + 3400 }; this.forceUpdate(); }
  tapCase(k) {
    if (this.stage === 'show') { this.choose(k); return; }
    if (this.stage !== 'idle') return;
    if (k === 2 && !this.pass2) { this.pass2 = true; this.snd('unlock', 0.7); this.snd('coins', 0.5, 1, 0.3); this.say('Stash 2 unlocked. In the game this is the Extra Stash Slot pass.'); return; }
    if (this.slots[k] < 0) { this.say(k === 0 ? 'You hold no fruit yet. Roll one.' : 'Empty. A fruit you roll can go here.'); return; }
    this.sel = k; this.armed = null; this.setMood(this.items[this.slots[k]].el); this.swapAt = this.clock; this.snd('ui_tap', 0.4); this.snd('el_' + this.el, 0.22, 1, 0.05);
  }
  useSel() { if (this.stage !== 'idle' || this.sel === 0 || this.slots[this.sel] < 0) return; var a = this.slots[0]; this.slots[0] = this.slots[this.sel]; this.slots[this.sel] = a; this.sel = 0; this.swapAt = this.clock; this.armed = null; this.snd('eat', 0.8); this.snd('power', 0.5, 1, 0.3); }
  dropSel() {
    if (this.stage !== 'idle' || this.sel === 0 || this.slots[this.sel] < 0) return;
    var it = this.items[this.slots[this.sel]]; if (it.r >= 2 && !this.arm('d' + this.sel)) return;
    this.undoS = { kind: 'drop', slot: this.sel, item: it.i, until: this.clock + 8000 }; this.slots[this.sel] = -1; this.sel = 0; this.armed = null; this.snd('letgo', 0.6); this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null);
  }
  toIdle() { this.stage = 'idle'; this.lots = []; this.sel = 0; this.armed = null; this.setMood(this.slots[0] >= 0 ? this.items[this.slots[0]].el : null); }
  componentDidMount() {
    this.setup();
    var self = this, A = this.A; this.lastReal = performance.now();
    if (typeof Image !== 'undefined') [A.fruits, A.icons, A.fx_fire, A.fx_dark, A.fx_mist].forEach(function (u) { var im = new Image(); im.src = u; (self.pre = self.pre || []).push(im); });
    this.iv = setInterval(function () { self.tick(); }, 16); this.auInit();
  }
  componentWillUnmount() { clearInterval(this.iv); if (this.au) { try { this.au.close(); } catch (e) {} this.au = null; } }
  tick() {
    var real = performance.now(), dtm = Math.min(60, real - this.lastReal), dt = dtm / 1000; this.lastReal = real;
    var sc = real < this.freezeUntil ? 0 : 1; this.clock += dtm * sc; this.grab(null);
    var c = this.clock, st = this.stage, self = this, r = function () { return self.rand(); }, H = this.H;
    if (this.glOk && !this.glLite) { this.pfN = (this.pfN || 0) + 1; this.pfT = (this.pfT || 0) + dtm; if (this.pfN === 90 && this.pfT / 90 > 36) { this.glLite = true; this.cv.width = 960; this.cv.height = 540; this.glErr = null; this.glOk = this.glInit(this.cv); } }   // a slow machine gets a lighter picture
    this.shake *= Math.pow(0.03, dt);
    if (st === 'drop' || st === 'climb') { this.orbA += dt * (0.9 + 0.4 * this.L); var lf0 = 0; this.lots.forEach(function (l) { if (!l.open) lf0++; }); this.orbR += (1.55 + 0.05 * lf0 - this.orbR) * Math.min(1, dt * 6); }
    if (this.auto && st === 'idle' && c >= this.autoAt) { if (this.tokens >= 1) this.start(); else this.auto = false; }      // auto roll: straight into the next one
    if (this.musicBackAt >= 0 && c >= this.musicBackAt) { this.musicBackAt = -1; this.loop('music', this.MUSIC, 1, 3); }
    if (st === 'drop' && c >= this.at + 420 * this.fastf) { this.stage = 'climb'; this.beatAt = c; this.beatDur = this.D[0] * this.fastf; this.snd('ring_lock', 0.3, this.SC[0]); }
    else if (st === 'climb' && c >= this.beatAt + this.beatDur) this.beat();
    else if (st === 'hush') {
      var hs = (c - this.at) / 1000, marks = this.res.r === 6 ? H.hb.concat(H.drums) : [0.3, 0.75, 1.2];
      if (this.res.r === 6) { if (!this.auF.m && hs >= H.morph) { this.auF.m = 1; this.snd('morph', 0.55); } if (!this.auF.i && hs >= H.ignite) { this.auF.i = 1; this.snd('ignite', 0.65); } }
      if (this.beatN < marks.length && hs >= marks[this.beatN]) { var bi = this.beatN, dj = bi - H.hb.length;
        if (this.res.r !== 6) this.snd('heartbeat', 0.55 + 0.1 * bi, 1); else if (dj < 0) this.snd('heartbeat', bi % 2 ? 0.55 : 0.75, bi % 2 ? 0.94 : 1); else this.snd('drum', 0.4 + 0.045 * dj, 1);
        this.beatN++; this.stepAt = c; this.shake = this.res.r === 6 && hs > H.ignite ? 3 + this.beatN * 0.5 : 2.5; if (hs > H.ignite || this.res.r === 5) { this.waveAt = c; this.waveK = 0.18; } }
      if (c - this.at >= this.hushDur) this.burst();
    }
    else if (st === 'burst' && c >= this.at + 520) {
      var cur = this.slots[0] >= 0 ? this.items[this.slots[0]] : null;
      this.better = !cur || this.hitOf(this.res) > this.hitOf(cur);
      if (!this.better && (this.res.r <= this.weakMax || (this.auto && !this.isNew))) { this.stage = 'pop'; this.at = c; this.undoS = { kind: 'gone', item: this.res.i, until: c + 8000 }; if (!this.auto) this.snd('letgo', 0.3, 1.2, 0.5); } else { this.stage = 'show'; this.at = c; this.auMove = 0; this.auF = {}; this.auto = false; }
    }
    else if (st === 'pop' && c >= this.at + this.popDur() * 1000) { this.toIdle(); this.autoAt = c + 160; }
    else if ((st === 'place' && c >= this.at + 620) || (st === 'gone' && c >= this.at + 560)) this.toIdle();
    if (this.stage === 'show') {                                   // the name lands, the moves tick in one by one, the number climbs
      var se = (c - this.at) / 1000, ld = this.res.r >= 5 ? 1.7 : 0, nmv = this.res.moves.length;
      if (!this.auF.n && ld && se >= ld) { this.auF.n = 1; this.snd('slam', 0.7); }
      while (this.auMove < nmv && se >= ld + 0.5 + this.auMove * 0.2) { this.snd('ui_tap', 0.15, 1 + 0.05 * this.auMove); this.auMove++; }
      if (!this.auF.d && se >= ld + 1.0 + nmv * 0.2) { this.auF.d = 1; if (this.better) this.snd('power', 0.45); }
    }
    if (this.armed && c > this.armed.until) this.armed = null;
    if (this.tip && c > this.tip.until) this.tip = null;
    // the page steps back for a great one and comes forward again
    var big = this.res && this.res.r >= 5, want = big && (st === 'hush' || st === 'burst' || (st === 'show' && (c - this.at) < 1500)) ? 1 : 0;
    this.away += (want - this.away) * Math.min(1, dt * (want ? 5 : 3.2));
    // sparks: pulled in while it climbs, drifting up in the light of a held Sun God
    var sun = (st === 'idle' && this.slots[this.sel] === 6) || ((st === 'burst' || st === 'show' || st === 'place') && this.res && this.res.r === 6);
    this.next -= dt; if (this.next <= 0) { this.next = sun ? 0.014 : 0.07; var a = r() * 6.283, d = 1.3 + r() * 3.6; if (st !== 'hush') this.spark(1, function () { return { x: Math.cos(a) * d, y: -1.2 + r() * 0.4, z: Math.sin(a) * d * 0.8, vx: (r() - 0.5) * 0.1, vy: 0.25 + r() * 0.6, vz: (r() - 0.5) * 0.1, k: 0, dr: 1, g: 0, s: 0.025 + r() * 0.045, c: sun ? [1, 0.9, 0.6] : [0.5, 0.62, 0.9], a: sun ? 0.9 : 0.45, l: 0, m: 2.5 + r() * 2.5 }; }); }
    var out = [];
    for (var i = 0; i < this.gp.length; i++) { var p = this.gp[i]; p.l += dt; if (p.l >= p.m) continue;
      if (p.k === 1) { var f = p.l / p.m, e2 = 1 - f * f; p.x *= Math.pow(e2, dt * 9); p.z *= Math.pow(e2, dt * 9); p.y += (0.25 - p.y) * dt * 6 * f; }
      else { var dd = Math.pow(p.dr, dt); p.vx *= dd; p.vy = p.vy * dd + p.g * dt; p.vz *= dd; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; }
      out.push(p); }
    this.gp = out;
    if (!this.dragging) { this.rotY += this.rotV * dt; var busy = st === 'drop' || st === 'climb', base = busy ? 1.4 + this.L * 1.1 : 0.45; this.rotV += (base - this.rotV) * Math.min(1, dt * 2.2); }
    // lightning for the Lightning fruit
    if (c >= this.boltAt) {
      var on = this.el === 'bolt' || (st === 'hush' && this.res && this.res.r === 5), list = [];
      if (on && this.rand() < (st === 'idle' ? 0.5 : 0.9)) { var nb = st === 'idle' ? 1 : 3, red = st === 'hush';
        for (var b = 0; b < nb; b++) { var a0 = this.rand() * 6.283, x = 640 + 70 * Math.cos(a0), y = 300 + 60 * Math.sin(a0), len = 150 + this.rand() * 190;
          for (var s = 0; s < 6; s++) { var a2 = a0 + (this.rand() - 0.5) * 1.5, l = len / 6 * (0.7 + this.rand() * 0.6); list.push({ style: 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;width:' + l.toFixed(0) + 'px;height:' + (3.4 - s * 0.35).toFixed(1) + 'px;transform:rotate(' + (a2 * 57.3).toFixed(0) + 'deg);background:' + (red ? '#FFD0D8' : '#FFFFFF') + ';box-shadow:0 0 10px ' + (red ? '#FF2A55' : '#FFE45A') + ',0 0 22px ' + (red ? '#FF2A55' : '#6FB8FF') }); x += l * Math.cos(a2); y += l * Math.sin(a2); } } }
      this.boltList = list; this.boltAt = c + (list.length ? 90 : 160 + this.rand() * (st === 'idle' ? 700 : 200));
    }
    if (this.au) this.auMeter();
    if (this.glOk) { try { this.glFrame(this.state3d()); } catch (e) { this.glErr = String(e); this.glOk = false; } }
    this.setState({ t: c });
  }
  // everything the 3D picture needs for this instant
  state3d() {
    var c = this.clock, t = c / 1000, st = this.stage, es = (c - this.at) / 1000, res = this.res, H = this.H, RF = this.RF;
    var cl = function (x) { return Math.max(0, Math.min(1, x)); }, ez = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    var pulse = Math.max(0, 1 - (c - this.stepAt) / 300), wv = (c - this.waveAt) / 900, busy = st === 'drop' || st === 'climb' || st === 'hush';
    var showing = st === 'idle' ? (this.slots[this.sel] >= 0 ? this.items[this.slots[this.sel]] : null) : busy ? null : res, elf = this.ELF[this.el] || [[0.3, 0.45, 1.0], [0.1, 0.14, 0.4]];
    var S = { t: t, fruit: 0, rotY: this.rotY, rotX: this.rotX, scale: 1, lift: 0.12 * Math.sin(t * 1.5), dist: 11.5, fov: 0.50, shiftY: 0.235 * (1 - this.away) + 0.06 * this.away, shake: [(Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake],
      morph: 0, take: 0, vein: [1, 1, 1], rim: [0.35, 0.5, 1.0], hot: 0, sil: 0, glow: 1, cloud: 0, sun: 0, dark: 0, energy: 0.30, colA: elf[0], colB: elf[1],
      lit: showing ? showing.r : -1, pulse: pulse, allGold: 0, ringFade: 1, ringCols: this.ringCols, wave: wv > 0 && wv < 1 ? ez(wv) * 1.3 : 9, waveA: wv > 0 && wv < 1 ? (1 - wv) * this.waveK : 0, ab: 0.15 * pulse, flash: 0, bloom: 0.45, shaft: 0, impact: 0, bars: 0, vig: 0.7 };
    var sunLook = function (hi) {                                 // the Sun God, revealed: hi = seconds since the hit
      S.fruit = 1; S.morph = 1; S.take = 1.3; S.cloud = 1; S.impact = hi < 0.05 ? 0 : hi < 0.11 ? 1 : hi < 0.17 ? 2 : 0; S.flash = hi < 0.05 ? 1 : hi < 0.17 ? 0 : Math.pow(cl(1 - (hi - 0.17) / 0.8), 2) * 0.9;
      S.sun = 0.85 + 0.6 * Math.pow(cl(1 - hi / 1.2), 2) + 0.08 * pulse; S.rim = [1.0, 0.70, 0.30]; S.hot = 0.35; S.glow = 0.9 + 0.3 * Math.sin(t * 3); S.vein = [1.0, 0.70, 0.18]; S.colA = [0.9, 0.5, 0.25]; S.colB = [0.30, 0.12, 0.45]; S.energy = 0.35; S.allGold = 1; S.lit = 6;
      S.scale = 1 + 0.55 * Math.pow(cl(1 - hi / 0.6), 3); S.dist = 7.0 + 4.5 * ez(hi / 1.4); S.bloom = 0.5 + 0.9 * Math.pow(cl(1 - hi / 1.5), 2); S.shaft = 0.40 + 0.8 * Math.pow(cl(1 - hi / 2.5), 2); S.ab = 1.6 * Math.pow(cl(1 - hi / 0.7), 2); S.vig = 0.6; };
    if (st === 'idle' || st === 'pop' || st === 'place' || st === 'gone') { if (showing && showing.key === 'sungod' && st !== 'pop') sunLook(9); else if (showing) { S.energy = 0.35 + 0.05 * showing.r; } return S; }
    if (st === 'drop' || st === 'climb') {                        // a plain fruit, and the power taking it one rarity at a time
      var L = this.L, tier = RF[Math.min(6, L)], dp = st === 'drop' ? ez(es / (0.42 * this.fastf)) : 1;
      S.fruit = 1; S.lift += 4.5 * (1 - dp) * (1 - dp); S.lit = st === 'drop' ? -1 : L; S.vein = tier; S.rim = tier; S.colA = tier; S.colB = [tier[0] * 0.4, tier[1] * 0.4, tier[2] * 0.4];
      S.take = st === 'drop' ? 0 : cl((L + ez((c - this.beatAt) / Math.max(1, this.beatDur) * 1.6)) / 7) * 1.3 + 0.001; S.energy = 0.3 + 0.12 * L + 0.3 * pulse; S.hot = 0.06 * L + 0.6 * pulse; S.scale = 1 + 0.06 * pulse; S.glow = 1 + pulse; S.bloom = 0.55 + 0.35 * pulse; S.ab = 0.25 * pulse;
      if (this.n > 1) {                                           // a roll of several: they all circle the dial, small; the ones that stop pop; the last one comes to the middle
        var me = this, orb = [], solo = this.soloAt >= 0, sk = solo ? ez((c - this.soloAt) / 450) : 0, s0 = 0.5 - 0.28 * (this.orbR - 1.55);      // the fewer are left, the bigger they are
        this.lots.forEach(function (l, i) {
          var P = me.orbP(l), fall = st === 'drop' ? 1 - ez((es - i * 0.025) / (0.36 * me.fastf)) : 0, k;
          if (l.open) { k = (c - l.openAt) / 260; if (k >= 1) return; orb.push({ x: P[0], y: P[1], z: P[2], s: s0 * (k < 0.3 ? 1 + 0.6 * k / 0.3 : 1.6 * (1 - (k - 0.3) / 0.7)), ry: t * 3 + l.a0, take: 1.3, col: RF[l.r], hot: 0.8, glow: 2.2 }); return; }
          if (l.main && solo) { if (sk < 1) orb.push({ x: P[0] * (1 - sk), y: P[1] + (S.lift - P[1]) * sk, z: P[2] * (1 - sk), s: s0 + (1 - s0) * sk, ry: S.rotY, take: S.take, col: tier, hot: S.hot, glow: S.glow }); return; }
          orb.push({ x: P[0], y: P[1] + 4.5 * fall * fall, z: P[2], s: s0 * (1 + 0.10 * pulse), ry: t * (1.2 + 0.3 * L) + l.a0 * 3, take: S.take, col: tier, hot: S.hot, glow: S.glow });
        });
        S.orb = orb; if (!(solo && sk >= 1)) S.fruit = 0;
      }
      return S;
    }
    if (st === 'hush') {
      S.fruit = 1; S.take = 1.3; S.lit = -1; S.ringFade = 0; S.bars = 0.08 * ez(es / 0.5);
      if (res.r === 5) { var m5 = RF[5]; S.vein = m5; S.rim = m5; S.dark = 0.7; S.colA = m5; S.colB = [0.3, 0.02, 0.08]; S.energy = 0.5 + 0.8 * pulse; S.glow = 1 + 2 * pulse; S.sil = 0.6; S.dist = 11.5 - 2.2 * ez(es / 1.5); S.ab = 0.5 * pulse; S.bloom = 0.8; return S; }
      var ign = es >= H.ignite ? ez((es - H.ignite) / (H.end - H.ignite)) : 0;
      S.morph = ez((es - H.morph) / (H.ignite - H.morph - 0.1)); S.cloud = ez((es - H.ignite - 0.3) / 1.2);
      if (es < H.ignite) { S.dark = cl(es / 0.25); S.sil = cl(es / 0.25); S.glow = 0.25 + 2.2 * pulse; S.rim = [0.9, 0.9, 1.0]; S.hot = -0.3 + 0.5 * pulse; S.energy = 0; S.bloom = 0.9; S.dist = 9.9 - 0.4 * es; S.vig = 1.0; S.ab = 0.3 * pulse; }
      else { S.sun = ign * 0.8 + 0.15 * pulse; S.dark = 1 - ign; S.sil = 1 - 0.08 * ign; S.rim = [1.0, 0.62, 0.22]; S.hot = 0.5 * ign + 0.5 * pulse; S.glow = 0.4 + 1.2 * pulse; S.energy = 0; S.bloom = 0.55 + 0.25 * ign; S.shaft = 0.75 * ign; S.dist = 8.6 - 1.6 * ign; S.vig = 0.9; S.ab = 0.35 * pulse + 0.2 * ign; }
      return S;
    }
    // burst and show
    var hi = st === 'burst' ? es : es + 0.52;
    if (res.r === 6) { sunLook(hi); S.bars = hi > 1.2 ? 0.08 * (1 - ez((hi - 1.2) / 0.8)) : 0.08; return S; }
    S.flash = Math.pow(cl(1 - hi / 0.5), 2) * (0.5 + 0.08 * res.r); S.energy = 0.4 + 0.08 * res.r + 0.5 * cl(1 - hi / 1.2); S.bloom = 0.5 + 0.5 * cl(1 - hi); S.ab = (0.5 + 0.15 * res.r) * Math.pow(cl(1 - hi / 0.6), 2); S.lit = res.r; S.pulse = Math.max(pulse, cl(1 - hi / 0.6));
    if (res.r === 5) S.bars = 0.08 * (1 - ez(hi / 0.8));
    return S;
  }
  renderVals() {
    this.setup();
    var self = this, A = this.A, R = this.R, c = this.clock, t = c / 1000, st = this.stage, res = this.res, none = 'display:none';
    var rgba = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; };
    var clamp = function (x) { return Math.max(0, Math.min(1, x)); }, ease = function (x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
    var odds = function (p) { var n = 100 / p; return '1 IN ' + (n >= 100 ? Math.round(n / 10) * 10 : n >= 10 ? Math.round(n) : n.toFixed(1)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var cn = this.cntShown, rates = this.rates(), es = (c - this.at) / 1000, busy = st === 'drop' || st === 'climb' || st === 'hush';
    var selItem = this.slots[this.sel] >= 0 ? this.items[this.slots[this.sel]] : null, inUse = this.slots[0] >= 0 ? this.items[this.slots[0]] : null;
    var showing = st === 'idle' ? selItem : busy ? null : res, is3d = showing && showing.key === 'sungod';
    var col = showing ? R[showing.r][1] : '#FFC440', el = this.EL[this.el] || ['#FFC440', '#0A1128'];
    var stepP = Math.max(0, 1 - (c - this.stepAt) / 380), CX = 640, CY = 304, away = this.away, big = res && res.r >= 5, lead = big ? 1.7 : 0;   // a great one holds the stage alone before its name comes
    // the fruit as a picture (every fruit but the Sun God, which is real 3D)
    var hero = 'opacity:0';
    if (showing && !is3d) {
      var m = A.meta[showing.key], k0 = Math.min(286 / m[3], 420 / m[2]), x = CX, y = CY + 5 * Math.sin(t * 1.6), k = k0, op = 1, rot = 1.2 * Math.sin(t * 0.9);
      if (st === 'burst') { var p = clamp(es / 0.42); k = k0 * (p < 0.6 ? 1.3 * ease(p / 0.6) : 1.3 - 0.3 * ease((p - 0.6) / 0.4)); op = clamp(es / 0.08); }
      else if (st === 'place') { var q = ease(es / 0.55); x = CX + (72 - CX) * q; y = CY + (150 + 136 * this.placeTo - CY) * q - 60 * Math.sin(Math.PI * q); k = k0 * (1 - 0.72 * q); op = 1 - clamp((es - 0.45) / 0.15); }
      else if (st === 'gone') { var g = clamp(es / 0.5); k = k0 * (1 - 0.5 * g); y = CY + 90 * g * g; op = 1 - g; rot = 30 * g; }
      else if (st === 'pop') { var pe = es / this.popDur(); k = k0 * 0.62; op = clamp((1 - pe) / 0.25); y = CY + 20; }
      else if (st === 'idle') k = k0 * (1 + 0.06 * Math.max(0, 1 - (c - Math.max(this.swapAt, this.moodAt)) / 260));
      hero = 'background-image:url(' + A.fruits + ');background-size:2560px 1280px;background-position:-' + (showing.i % 4) * 640 + 'px -' + (showing.i >> 2) * 640 + 'px;transform-origin:' + m[0] + 'px ' + m[1] + 'px;transform:translate(' + (x - m[0]).toFixed(1) + 'px,' + (y - m[1]).toFixed(1) + 'px) scale(' + k.toFixed(3) + ') rotate(' + rot.toFixed(2) + 'deg);opacity:' + op.toFixed(2) + ';filter:drop-shadow(0 0 ' + (14 + 6 * Math.sin(t * 2)).toFixed(0) + 'px ' + rgba(col, 0.55) + ') drop-shadow(0 10px 12px rgba(0,0,0,.45))';
    }
    var fxBack = [], fxFront = [], spr = function (sheet, x2, y2, sx, sy, ph, o, blend) { var f = Math.floor(t * 13 + ph) % 16; return { style: 'left:' + (x2 - 96) + 'px;top:' + (y2 - 256) + 'px;background-image:url(' + sheet + ');background-size:1536px 512px;background-position:-' + (f % 8) * 192 + 'px -' + (f >> 3) * 256 + 'px;transform:scale(' + sx + ',' + sy + ');opacity:' + o + (blend ? ';mix-blend-mode:screen' : '') }; };
    var elOn = !busy && showing ? clamp((c - this.moodAt) / 400) : 0, eo = function (v) { return (v * elOn).toFixed(2); };
    if (elOn > 0 && st !== 'place' && st !== 'gone' && st !== 'pop') {
      if (this.el === 'fire') fxBack.push(spr(A.fx_fire, 566, 430, 1.35, 1.35, 0, eo(0.8), 1), spr(A.fx_fire, 640, 418, 1.7, 1.75, 5, eo(0.85), 1), spr(A.fx_fire, 716, 430, 1.35, 1.3, 11, eo(0.8), 1));
      else if (this.el === 'dark') fxBack.push(spr(A.fx_dark, 560, 455, 2.0, 1.6, 0, eo(0.9), 0), spr(A.fx_dark, 724, 455, 2.0, 1.6, 12, eo(0.9), 0));
      else if (this.el === 'ice') fxFront.push(spr(A.fx_mist, 560, 500, 2.8, 0.75, 2, eo(0.7), 1), spr(A.fx_mist, 720, 500, 2.8, 0.75, 9, eo(0.7), 1));
    }
    var tray = [], multi = this.n > 1 && this.lots.length > 1;     // a roll of several: one tile each, in the order they drop out
    if (multi) {
      var nl = this.lots.length, ord = this.lots.slice().sort(function (a, b) { return (a.main ? 99 : a.r) - (b.main ? 99 : b.r) || a.j - b.j; }), cc2 = R[Math.min(6, this.L)][1];
      var tk = st === 'show' ? ease((es - lead - 0.1) / 0.35) : st === 'place' || st === 'gone' ? 1 : 0, sz = 50 - 36 * tk, pitch = 58 - 38 * tk, ty = 66 + 78 * tk, x0 = 640 - (nl * pitch - (pitch - sz)) / 2, vis = (1 - away) * (st === 'hush' ? 0 : 1);
      ord.forEach(function (l, i5) { var oc = R[l.r][1], pp = l.open ? Math.max(0, 1 - (c - l.openAt) / 320) : 0, ic = Math.round(sz * 0.86);
        tray.push({ box: 'left:' + (x0 + i5 * pitch).toFixed(1) + 'px;top:' + ty.toFixed(1) + 'px;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;border-radius:' + (12 - 5 * tk).toFixed(0) + 'px;opacity:' + vis.toFixed(2) + ';' + (l.open ? 'border:2px solid ' + oc + ';background:' + rgba(oc, 0.20 + 0.6 * tk) + ';box-shadow:0 0 ' + (8 + 24 * pp).toFixed(0) + 'px ' + rgba(oc, 0.8) + (l.main ? ',0 0 0 2px #FFE27A' : '') + ';transform:scale(' + (1 + 0.4 * pp).toFixed(2) + ')' : 'border:2px dashed ' + rgba(cc2, 0.6) + ';background:' + rgba(cc2, 0.06 + 0.05 * Math.sin(t * 7 + i5))),
          pic: l.open && tk < 0.98 ? 'width:' + ic + 'px;height:' + ic + 'px;margin:-' + (ic / 2).toFixed(1) + 'px 0 0 -' + (ic / 2).toFixed(1) + 'px;background-image:url(' + A.icons + ');background-size:' + ic * 4 + 'px ' + ic * 2 + 'px;background-position:-' + (l.r % 4) * ic + 'px -' + (l.r >> 2) * ic + 'px;opacity:' + (1 - tk).toFixed(2) : 'display:none' }); });
    }
    var rdOn = st === 'climb', rdL = Math.min(6, this.L), rdCol = R[rdL][1], cur0 = inUse ? inUse.r : -1, left = this.lots.filter(function (l) { return !l.open; }).length;
    var plateOn = !!showing && st !== 'pop' && !(st === 'burst') && !(st === 'show' && es < lead), nk = st === 'show' ? clamp((es - lead) / 0.3) : 1, nm = showing ? showing.name.toUpperCase() : '', slam = st === 'show' ? Math.max(0, 1 - (es - lead) / 0.35) : 0;
    // right panel
    var pIt = showing || inUse, pc = pIt ? R[pIt.r][1] : '#8FA0C2', moves = [], stats = [];
    if (pIt) { pIt.moves.forEach(function (mv, i2) { var at2 = lead + 0.5 + i2 * 0.2, k3 = st === 'show' ? clamp((es - at2) / 0.18) : 1, role = self.ROLE[mv[1]];
        moves.push({ style: 'top:' + (172 + i2 * 54) + 'px;border-color:' + role[1] + ';opacity:' + k3.toFixed(2) + ';transform:translateX(' + ((1 - k3) * 24).toFixed(0) + 'px)', role: role[0], roleStyle: 'color:' + role[1], name: mv[0], fx: mv[3], pct: mv[2] ? mv[2] + '%' : '', pctStyle: 'color:' + (mv[2] >= 600 ? '#FFFFFF' : mv[2] >= 380 ? '#FFE7A0' : '#EEF2F8') }); });
      pIt.stats.forEach(function (s2) { stats.push({ text: s2, style: 'background:' + rgba(pc, 0.16) + ';color:' + pc + ';border:1px solid ' + rgba(pc, 0.5) }); }); }
    var tEnd = pIt ? lead + 0.5 + pIt.moves.length * 0.2 : 0, dk = st === 'show' ? clamp((es - tEnd) / 0.5) : 1;
    var myHit = inUse ? this.hitOf(inUse) : this.base, itHit = pIt ? this.hitOf(pIt) : this.base, isMine = pIt === inUse, shown = myHit + (itHit - myHit) * (1 - Math.pow(1 - dk, 3)), pctUp = Math.round((itHit / myHit - 1) * 100), up = itHit >= myHit;
    var names = ['LEGENDARY', 'MYTHICAL', 'SECRET'], caps = [50, 200, 500], pities = [], near = 0;
    for (var q2 = 0; q2 < 3; q2++) { var lf = caps[q2] - cn[q2]; if (lf < caps[near] - cn[near]) near = q2; pities.push({ wrap: 'top:' + (142 + q2 * 42) + 'px', name: names[q2], nameStyle: 'color:' + R[4 + q2][1], left: 'in ' + lf, fill: 'width:' + (cn[q2] / caps[q2] * 100).toFixed(1) + '%;background:' + R[4 + q2][1] + ';box-shadow:0 0 8px ' + R[4 + q2][1] }); }
    var rateRows = R.map(function (r, i3) { return { style: 'top:' + (290 + i3 * 38) + 'px;border-left:4px solid ' + r[1], name: r[0], nameStyle: 'color:' + r[1], odds: odds(rates[i3]) + '  ·  ' + (rates[i3] >= 1 ? rates[i3].toFixed(1) : rates[i3].toFixed(2)) + '%' }; });
    // the three slots
    var choosing = this.live(), armedK = this.armed ? this.armed.k : '', cs = {}, slotNames = ['YOU USE THIS', 'STASH 1', 'STASH 2'];
    for (var s3 = 0; s3 < 3; s3++) {
      var id = this.slots[s3], it = id >= 0 ? this.items[id] : null, locked = s3 === 2 && !this.pass2, rc2 = it ? R[it.r][1] : '#5A6A8C', isSel = st === 'idle' && this.sel === s3 && it, arm = armedK === 'p' + s3;
      var landed = st === 'place' && this.placeTo === s3 ? Math.max(0, 1 - Math.abs(es - 0.5) / 0.2) : 0, hint, hintCol = '#8E9BB8';
      if (locked) hint = ''; else if (choosing) { if (arm) { hint = 'TAP AGAIN: your ' + it.name + ' is lost'; hintCol = '#FF8A8A'; } else if (it) { hint = 'Put it here: replaces this'; hintCol = '#FFC9A0'; } else { hint = 'Put it here: empty, safe'; hintCol = '#7BF0A4'; } }
      else if (!it) hint = s3 === 0 ? 'Roll your first fruit' : 'Empty'; else hint = isSel ? (s3 === 0 ? 'On the stage now' : 'Looking at it') : 'Tap to look at it';
      cs['c' + s3 + '_box'] = 'background:linear-gradient(180deg,' + rgba(rc2, it ? 0.20 : 0.05) + ',rgba(6,8,22,.9));border-color:' + (arm ? '#FF5A5A' : rgba(rc2, isSel || choosing ? 1 : 0.55)) + ';box-shadow:' + (isSel ? '0 0 18px ' + rgba(rc2, 0.6) : choosing && !locked ? '0 0 ' + (10 + 8 * Math.sin(t * 6)).toFixed(0) + 'px ' + rgba(arm ? '#FF5A5A' : '#FFC440', 0.7) : 'none') + ',0 8px 20px rgba(0,0,0,.4);transform:scale(' + (1 + 0.06 * landed).toFixed(3) + ')';
      cs['c' + s3 + '_pic'] = it ? 'background-image:url(' + A.icons + ');background-size:416px 208px;background-position:-' + (it.i % 4) * 104 + 'px -' + (it.i >> 2) * 104 + 'px;filter:drop-shadow(0 0 8px ' + rgba(rc2, 0.6) + ')' : locked ? 'opacity:0' : 'border:2px dashed rgba(160,185,230,.25);border-radius:50%;box-sizing:border-box;transform:scale(.62)';
      cs['c' + s3 + '_slot'] = slotNames[s3]; cs['c' + s3 + '_slotStyle'] = 'color:' + (s3 === 0 ? '#FFC440' : '#A9BBDB');
      cs['c' + s3 + '_name'] = it ? it.name.toUpperCase() : locked ? 'LOCKED' : 'EMPTY'; cs['c' + s3 + '_rar'] = it ? R[it.r][0] : ''; cs['c' + s3 + '_rarStyle'] = 'color:' + rc2;
      cs['c' + s3 + '_hint'] = hint; cs['c' + s3 + '_hintStyle'] = 'color:' + hintCol;
    }
    var dots = [], gi = 0, held = 0, selfFound = this.found;
    this.GROUPS.forEach(function (n4, r4) { for (var j4 = 0; j4 < n4; j4++) { var on4 = j4 === 0 && selfFound[r4]; if (on4) held++; dots.push({ style: 'left:' + (34 + (gi % 14) * 17.7).toFixed(1) + 'px;top:' + (534 + Math.floor(gi / 14) * 22) + 'px;' + (on4 ? 'background:' + R[r4][1] + ';box-shadow:0 0 8px ' + R[r4][1] : 'border:1.5px solid ' + rgba(R[r4][1], 0.35)) }); gi++; } });
    var gold = 'background:linear-gradient(180deg,#FFE27A,#FFB428 55%,#D98A10);color:#2A1406;border:2.5px solid #2A1406', plain = 'background:rgba(10,14,30,.88);color:#EEF2F8;border:2px solid rgba(160,185,230,.5)', red = 'background:linear-gradient(180deg,#FF8A8A,#E03A3A);color:#2A0606;border:2.5px solid #2A0606', green = 'background:linear-gradient(180deg,#B8FF8A,#4FD060);color:#0B2A10;border:2.5px solid #0B2A10';
    var nSt = function (n5) { return self.count === n5 ? 'background:#FFC440;color:#2A1406;border:2px solid #2A1406' : 'background:rgba(10,14,30,.85);color:' + (self.tokens >= n5 ? '#EEF2F8' : '#5A6A8C') + ';border:1.5px solid rgba(160,185,230,.35)'; };
    var stBtn = function (k4) { var cur4 = self.slots[k4] >= 0 ? self.items[self.slots[k4]] : null, lock4 = k4 === 2 && !self.pass2, a4 = armedK === 'p' + k4;
      return { text: a4 ? 'TAP AGAIN' : 'STASH ' + k4, sub: lock4 ? 'locked  ·  unlock 149 R$' : a4 ? 'your ' + cur4.name + ' will be lost' : cur4 ? 'replaces ' + cur4.name : 'empty: nothing lost', style: lock4 ? green : a4 ? red : !cur4 ? gold : plain }; };
    var s1 = stBtn(1), s2b = stBtn(2), nRoll = Math.min(this.count, Math.max(1, this.tokens)), uAlive = this.undoS && c < this.undoS.until && (st === 'idle' || st === 'pop');
    var undoIt = uAlive ? this.items[this.undoS.kind === 'replace' ? this.undoS.was : this.undoS.item] : null;
    var shS = (c - this.shoutAt) / 1000, shOn = big && shS > 0 && shS < 6 && (st === 'show' || st === 'place' || st === 'idle');
    // the server's luck
    var sOn = this.srvOn(), sLeft = Math.max(0, (this.srvUntil - c) / 1000), sm = Math.floor(sLeft / 60), ss = Math.floor(sLeft % 60), sPop = Math.max(0, 1 - Math.abs(c - this.srvAt) / 500);
    // the page steps back: left and right swing away, top and bottom slide out
    // the doom-roll row: the last twelve results, and how close the next certain one is
    var hist = [], hp = Math.max(0, 1 - (c - this.histAt) / 350), hn = this.hist.length;
    for (var h2 = 0; h2 < 12; h2++) { var hv = h2 < hn ? this.hist[h2] : -1, hc = hv >= 0 ? R[hv][1] : '';
      hist.push({ style: 'left:' + (11 + (h2 % 6) * 15.4).toFixed(1) + 'px;top:' + (22 + Math.floor(h2 / 6) * 17) + 'px;' + (hv < 0 ? 'border:1.5px solid rgba(160,185,230,.22)' : 'background:' + hc + (hv >= 3 ? ';box-shadow:0 0 8px ' + hc : '') + (h2 >= hn - this.n ? ';transform:scale(' + (1 + 0.9 * hp).toFixed(2) + ')' : '')) }); }
    var pl = caps[near] - cn[near], pHot = pl <= 10, pcol = R[4 + near][1], ppop = Math.max(0, 1 - (c - this.pityAt) / 400), idleish = st === 'idle' || st === 'pop';
    var grp = function (dx, dy, ry) { return away < 0.002 ? '' : 'transform:perspective(900px) translate(' + (dx * away).toFixed(0) + 'px,' + (dy * away).toFixed(0) + 'px) rotateY(' + (ry * away).toFixed(1) + 'deg);opacity:' + (1 - away).toFixed(2) + (away > 0.5 ? ';pointer-events:none' : ''); };
    return Object.assign({
      tabs: this.tabs, fx: away > 0.3 ? [] : this.fxList, fxBack: fxBack, fxFront: fxFront, bolts: this.boltList, tray: tray, hist: hist, orbN: multi ? String(left) : '', orbNStyle: multi && (st === 'drop' || st === 'climb') && this.soloAt < 0 ? 'font-size:86px;color:' + rdCol + ';opacity:.92;transform:scale(' + (1 + 0.45 * stepP * stepP).toFixed(3) + ')' : none, moves: moves, stats: stats, pities: pities, rates: rateRows, dots: dots,
      skip: this.onSkip, roll: this.onRoll, tap0: this.onTap[0], tap1: this.onTap[1], tap2: this.onTap[2], n1: this.onN[0], n3: this.onN[1], n5: this.onN[2], n10: this.onN[3], speed: this.onSpeed, weak: this.onWeak,
      tabPower: this.onPower, tabOdds: this.onOdds, useSel: this.onUseSel, dropSel: this.onDropSel, stash1: this.onStashTo[0], stash2: this.onStashTo[1], letGo: this.onGo, undo: this.onUndo, slBuy: this.onLuck,
      grpT: grp(0, -110, 0), grpL: grp(-380, 0, 38), grpR: grp(380, 0, -38), grpB: grp(0, 160, 0),
      cam: '', hero: hero, ghost: 'opacity:0',
      edge: 'box-shadow:inset 0 0 220px rgba(0,0,0,' + (0.5 * (1 - away)).toFixed(2) + ')', flash: 'opacity:0', skipStyle: st === 'drop' || st === 'climb' ? '' : none,
      kinds: [['FRUIT', this.tokens, 1], ['STYLE', 729, 0], ['WEAPON', 741, 0], ['BLOODLINE', 735, 0]].map(function (k5) { return { name: k5[0], count: String(k5[1]), style: k5[2] ? 'background:linear-gradient(180deg,#FFE27A,#FFB428);color:#2A1406;border:2.5px solid #2A1406;box-shadow:0 4px 0 #7A4A08' : 'background:rgba(10,14,30,.8);color:#7F8FB0;border:1.5px solid rgba(160,185,230,.25)' }; }),
      slBox: sOn ? 'background:rgba(8,30,16,.9);border-color:#7BF0A4;box-shadow:0 0 ' + (14 + 30 * sPop).toFixed(0) + 'px rgba(123,240,164,.6);transform:scale(' + (1 + 0.08 * sPop).toFixed(3) + ')' : 'background:rgba(10,14,30,.85);border-color:rgba(160,185,230,.3)',
      slFill: 'width:' + (sOn ? Math.min(100, sLeft / 1800 * 100) : 0).toFixed(1) + '%;background:linear-gradient(90deg,rgba(123,240,164,.10),rgba(123,240,164,.34))', slLabelStyle: 'color:' + (sOn ? '#7BF0A4' : '#8FA0C2'),
      slLabel: sOn && sLeft < 60 ? 'ENDING SOON' : 'SERVER LUCK', slVal: sOn ? 'x2  ' + sm + ':' + (ss < 10 ? '0' : '') + ss : 'OFF',
      slValStyle: 'color:' + (!sOn ? '#5A6A8C' : sLeft < 60 ? '#FF9A6A' : '#FFFFFF') + (sOn && sLeft < 60 ? ';opacity:' + (0.65 + 0.35 * Math.sin(t * 10)).toFixed(2) : ''),
      slOdds: (sOn ? 'SECRET: ' : 'x2 = SECRET ') + odds(this.rates(true)[6]), slOddsStyle: 'color:' + (sOn ? '#B8FFCF' : '#8FA0C2'),      // what the luck is worth, in the one number the player cares about
      plate: 'opacity:' + (plateOn ? nk : 0).toFixed(2), pillText: showing ? R[showing.r][0] + '  ·  ' + odds(st !== 'idle' && this.resP ? this.resP : rates[showing.r]) : '', pillStyle: 'background:' + col + ';box-shadow:0 0 16px ' + col,
      nameText: nm, nameStyle: 'font-size:' + (nm.length > 18 ? 30 : nm.length > 13 ? 38 : 46) + 'px;transform:scale(' + (1 + 0.5 * slam * slam).toFixed(3) + ');text-shadow:0 0 ' + (20 + 30 * slam).toFixed(0) + 'px ' + rgba(col, 0.8), tagLine: '',
      showNew: st === 'show' && this.isNew && es > lead, newStyle: 'opacity:' + clamp((es - lead - 0.3) / 0.15).toFixed(2) + ';transform:rotate(8deg) scale(' + (1 + 0.6 * Math.max(0, 1 - (es - lead - 0.3) / 0.25)).toFixed(2) + ')',
      shout: shOn ? 'background:linear-gradient(90deg,#0A0E1E,' + rgba(col, 0.30) + ',#0A0E1E),#0A0E1E;color:' + col + ';border:1.5px solid ' + rgba(col, 0.8) + ';box-shadow:0 0 24px ' + rgba(col, 0.5) + ';opacity:' + Math.min(clamp(shS / 0.3), clamp((6 - shS) / 0.5)).toFixed(2) + ';transform:translateY(' + ((1 - ease(shS / 0.3)) * -30).toFixed(0) + 'px);z-index:5' : none,
      shoutText: res ? 'SERVER  ·  YOU ROLLED ' + res.name.toUpperCase() + '  ·  ' + odds(this.resP || rates[res.r]) : '',
      rdStyle: rdOn ? 'color:' + rdCol + ';transform:scale(' + (1 + 0.7 * stepP * stepP).toFixed(3) + ');text-shadow:0 0 ' + (16 + 30 * stepP).toFixed(0) + 'px ' + rdCol : none, rdWord: R[rdL][0], rdOdds: odds(rates[rdL]),
      rdNote: inUse && this.L > cur0 ? 'RARER THAN YOUR ' + inUse.name.toUpperCase() : this.n > 1 && left <= 1 ? 'LAST ONE STANDING' : '',
      popStyle: st === 'pop' ? 'color:' + col + ';opacity:' + Math.min(1, es / 0.12, Math.max(0, (this.popDur() - es) / 0.2)).toFixed(2) : none, popName: res ? res.name.toUpperCase() : '',
      popNote: this.n > 1 ? 'best of ' + this.n + ': nothing beat your ' + (inUse ? inUse.name : 'fruit') : 'weaker than your ' + (inUse ? inUse.name : 'fruit') + ': let go',
      caseTitle: choosing ? 'TAP A SLOT TO PUT IT THERE' : 'YOUR FRUITS', foundText: held + ' / 42', foundNote: 'This board has 7 of the 42 made, one of each rarity.',
      lockStyle: this.pass2 ? none : '', buyStyle: this.pass2 ? none : '',
      panel: 'border-color:' + rgba(pc, 0.55) + ';box-shadow:0 0 ' + (st === 'show' ? 26 : 12) + 'px ' + rgba(pc, 0.25),
      tpStyle: !this.odds ? 'background:' + pc + ';color:#0A0C1C;border:0' : 'background:transparent;color:#A9BBDB;border:1.5px solid rgba(160,185,230,.35)', toStyle: this.odds ? 'background:#FFC440;color:#0A0C1C;border:0' : 'background:transparent;color:#A9BBDB;border:1.5px solid rgba(160,185,230,.35)',
      showPower: !this.odds && !!pIt, showOdds: this.odds || !pIt, movesTitle: 'THE MOVES IT GIVES YOU',
      hasPassive: !!(pIt && pIt.passive) && !this.odds, passive: pIt && pIt.passive ? pIt.passive : '', passiveStyle: pIt ? 'top:' + (176 + pIt.moves.length * 54) + 'px;border-color:' + pc + ';color:' + pc + ';opacity:' + (st === 'show' ? clamp((es - tEnd) / 0.25) : 1).toFixed(2) : none,
      oldDmg: isMine ? '' : this.fmt(myHit) + ' ▸', oldStyle: isMine ? none : '', newDmg: this.fmt(isMine ? myHit : shown), newDmgStyle: 'color:' + (isMine ? '#FFE7A0' : up ? '#7BF0A4' : '#FF8A8A'),
      delta: isMine ? 'IN USE' : (pctUp >= 0 ? '+' : '') + pctUp + '%', deltaStyle: isMine ? 'background:rgba(255,196,64,.18);color:#FFC440' : 'background:' + (up ? '#7BF0A4' : 'rgba(255,138,138,.25)') + ';color:' + (up ? '#0B2A16' : '#FFB0B0') + ';opacity:' + (dk >= 1 ? 1 : 0),
      verdict: !pIt || isMine ? '' : !inUse ? '' : up ? 'HITS HARDER THAN YOUR ' + inUse.name.toUpperCase() : 'YOUR ' + inUse.name.toUpperCase() + ' HITS HARDER',
      ratesTitle: 'EVERY ROLL  ·  YOUR LUCK x' + this.luck() + (sOn ? '  ·  SERVER x2' : ''), oddsNote: sOn ? 'Server luck is on: double the chance of a Legendary, a Mythical and a Secret.' : 'Server luck doubles the chance of a Legendary, a Mythical and a Secret.',
      showRoll: idleish && this.tokens >= 1, showOffer: idleish && this.tokens < 1, buy5: this.onBuy[0], buy25: this.onBuy[1],
      offerLine: pl + ' MORE ROLLS AND A ' + names[near] + ' IS CERTAIN' + (sOn ? '  ·  x2 LUCK IS RUNNING' : ''), offerLineStyle: 'color:' + pcol,
      auto: this.onAuto, autoText: this.auto ? 'STOP' : 'AUTO', autoSub: this.auto ? this.autoN + ' ROLLED' : 'KEEPS ROLLING', autoStyle: this.auto ? red : plain,
      rollStyle: sOn ? 'box-shadow:0 7px 0 #7A4A08,0 0 26px rgba(123,240,164,.75),0 14px 30px rgba(0,0,0,.5)' : '', rollText: this.tokens < 1 ? '5 ROLLS  ·  29 R$' : nRoll > 1 ? 'ROLL ' + nRoll : 'ROLL', rollSub: this.tokens < 1 ? (caps[near] - cn[near]) + ' ROLLS FROM A CERTAIN ' + names[near] : this.tokens.toLocaleString('en-US') + (this.tokens === 1 ? ' FRUIT ROLL' : ' FRUIT ROLLS') + (nRoll > 1 ? '  ·  KEEPS THE BEST' : ''),
      n1Style: nSt(1), n3Style: nSt(3), n5Style: nSt(5), n10Style: nSt(10), speedText: 'SHOW: ' + ['FULL', 'QUICK', 'INSTANT'][this.speedMode], weakText: 'LET WEAK ONES GO: ' + ['OFF', 'COMMON', 'UP TO UNCOMMON', 'UP TO RARE'][this.weakMax + 1],
      showSwap: st === 'idle' && this.sel > 0 && !!selItem, dropSelText: armedK === 'd' + this.sel ? 'TAP AGAIN: IT IS GONE' : 'LET IT GO', dropSelStyle: armedK === 'd' + this.sel ? red : plain,
      showChoice: st === 'show' && choosing,
      useText: armedK === 'p0' ? 'TAP AGAIN' : 'USE IT', useSub: armedK === 'p0' ? 'your ' + inUse.name + ' will be lost' : inUse ? 'replaces your ' + inUse.name : 'your first fruit', useStyle: armedK === 'p0' ? red : this.better ? gold : plain,
      st1Text: s1.text, st1Sub: s1.sub, st1Style: s1.style, st2Text: s2b.text, st2Sub: s2b.sub, st2Style: s2b.style,
      goText: armedK === 'go' ? 'TAP AGAIN' : 'LET IT GO', goSub: armedK === 'go' ? 'it will be gone' : 'you can take it back', goStyle: armedK === 'go' ? red : plain,
      pityStyle: '', pityLine: pHot ? 'ONLY ' + pl + ' MORE: A ' + names[near] + ' IS CERTAIN' : names[near] + ' CERTAIN IN ' + pl + ' ROLLS',
      pityTextStyle: 'color:' + (pHot ? '#FFB06A;opacity:' + (0.7 + 0.3 * Math.sin(t * 9)).toFixed(2) : '#C9D6EC'),
      pityFill: 'width:' + (cn[near] / caps[near] * 100).toFixed(1) + '%;background:' + pcol + ';box-shadow:0 0 ' + (6 + 16 * ppop).toFixed(0) + 'px ' + pcol + ';transform:scaleY(' + (1 + 1.2 * ppop).toFixed(2) + ')',
      showUndo: !!uAlive && !this.auto, undoText: uAlive ? (this.undoS.kind === 'replace' ? undoIt.name + ' was replaced.' : undoIt.name + ' was let go.') : '',
      showTip: (!!this.tip && !uAlive) || !!this.glErr, tipText: this.glErr ? String(this.glErr).slice(0, 200) : this.tip ? this.tip.text : ''
    }, cs);
  }
}); } };
