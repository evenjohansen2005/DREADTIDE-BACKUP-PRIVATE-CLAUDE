/* dev: how the lab assembles each king at rest */
window.LAB_DRAW = function (g, K, ax, ay) {
  function dr(p, x, y) { if (!p) return; g.drawImage(p.cv, Math.round(ax + x + p.x0), Math.round(ay + y + p.y0)); }
  var P = K.parts;
  if (K.id === 'leviathan') { dr(P.coilFar, -300, -20); dr(P.coilMid, -160, 0); dr(P.neck, 0, 0); dr(P.jaw[1], K.HP[0], K.HP[1]); dr(P.head, K.HP[0], K.HP[1]); dr(P.eye[0], K.HP[0] + K.eyeAt[0], K.HP[1] + K.eyeAt[1]); dr(P.pupil, K.HP[0] + K.eyeAt[0] - 2, K.HP[1] + K.eyeAt[1]); dr(P.coilNear, 150, 30); }
  if (K.id === 'angler') { g.fillStyle = '#05060C'; g.fillRect(0, 0, 2000, 2000); dr(P.tentA[0], -330, 0); dr(P.tentC[0], 230, 0); dr(P.rod[1], 0, 0); dr(P.body, 0, 0); dr(P.eye[0], K.EYE[0], K.EYE[1]); dr(P.pupil, K.EYE[0] - 6, K.EYE[1]); var t = P.rodTip[1]; dr(P.lure[0], t[0], t[1] + 10); dr(P.tentB[0], -200, 30); }
  if (K.id === 'turtle') { dr(P.neck, 0, 0); dr(P.jaw[1], K.HP[0], K.HP[1]); dr(P.head, K.HP[0], K.HP[1]); dr(P.eye[0], K.HP[0] + K.eyeAt[0], K.HP[1] + K.eyeAt[1]); dr(P.pupil, K.HP[0] + K.eyeAt[0] - 2, K.HP[1] + K.eyeAt[1]); dr(P.body, 0, 0); dr(P.flipper, -120, 10); }
};
