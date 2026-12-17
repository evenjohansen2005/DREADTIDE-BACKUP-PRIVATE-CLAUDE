  function showPose(t, p) {
    var s = show, T = s.T, big = 1 + .05 * s.L, u, v, pl = clamp((t - s.pulse) / 140, 0, 1);
    p.look = [1, 0];
    if (t < T.swell) {                                                      /* the anticipation: it sees the fish, crouches, then springs up with its cheeks full of air */
      u = t / T.swell; p.wide = 1; p.pup = 1; p.look = [1, -.4];
      if (u < .6) { p.sq = Math.sin(u / .6 * Math.PI / 2) * 2.2; p.mo = .3; } else { v = (u - .6) / .4; p.sq = 2.2 - 3.6 * v; p.cheek = v; p.hy = -2 * v; }
    }
    else if (t < T.chomp) {                                                 /* the change: the head swells with its lips shut (a grin, two fang tips), then the jaw DROPS to the planks, overshoots and settles;
                                                                               the tongue licks the chops, right then left, and rolls out to wait for the fish */
      u = t - T.swell; p.m = Math.max(.13, back(u / 170)) * (u < 170 ? 1 : big); v = (u - 130) / 210; p.open = v <= 0 ? (p.m > .97 ? .1 : 0) : Math.max(.1, back(v));
      if (u < 130) p.sq = -1.2 * (1 - u / 130);
      if (u > 330 && u < 610) p.lickm = (u - 330) / 280; else if (u >= 610) { p.tongue = clamp(.7 + .3 * back((u - 610) / 160), 0, 1.06); p.tw = Math.sin(t / 90); }
      if (pl < 1 && t >= s.pulse) { p.open *= 1 - .2 * Math.sin(pl * Math.PI); p.sq = -Math.sin(pl * Math.PI) * .8; p.lickm = null; if (!p.tongue) p.tongue = .7; }
      if (t > T.last) { v = (t - T.last) / (T.chomp - T.last); p.open = 1 + .14 * v; p.tongue = (p.tongue || 0) * (1 - v); p.lickm = null; p.hy = -2 * v; p.rage = 1; }
    }
    else if (t < T.slurp) { u = t - T.chomp; p.m = big; p.ch = 1; p.rage = 1; p.sq = Math.max(0, 1 - u / 160) * 2.2 * Math.cos(u / 22); p.look = [Math.round(Math.sin(u / 60)), 0]; }
    else if (t < T.gulp) { u = (t - T.slurp) / (T.gulp - T.slurp); p.m = big * (1 - ease(u * 1.25)); p.open = 0; p.hy = 26 * Math.pow(p.m / big, 2); if (p.m < .12) { p.m = 0; p.hy = 0; p.cheek = 1; p.blink = 1; } }
    else if (t < T.burp) { u = (t - T.gulp) / (T.burp - T.gulp); p.cheek = 1 - u; p.blink = 1; p.sq = Math.sin(u * Math.PI) * 2; p.fat = (KNOB.fat + 4 + s.L * 3) * back(u); }
    else if (t < T.lick) { u = (t - T.burp) / (T.lick - T.burp); p.fat = lerp(KNOB.fat + 4 + s.L * 3, KNOB.fat + s.L * 2, ease(u)); if (u < .5) { p.mo = 1; p.hy = -3; p.wide = 1; p.look = [0, -1]; p.sq = -1; } else { p.blink = u < .62; p.look = [0, 0]; } }
    else { u = (t - T.lick) / (T.end - T.lick); p.fat = KNOB.fat + s.L * 2; p.happy = 1; p.lick = u < .75 ? u / .75 : null; p.hy = Math.round(Math.sin(u * Math.PI * 2)) * -1; }
    return p;
  }
