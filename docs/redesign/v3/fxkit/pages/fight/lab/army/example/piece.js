/* EXAMPLE PIECE (replace with yours): the r2a chest climbs its 7 rungs with a simple bounce. window.PIECE = { dur, init, draw(ctx, t, S) } */
window.PIECE = {
  dur: 7000,
  draw: function (c, t, S) {
    var rung = 1 + Math.min(6, Math.floor(t / 1000)), k = (t % 1000) / 1000, hop = Math.sin(Math.min(1, k * 4) * Math.PI) * 12;
    S.drawDeck(c, {});
    S.sprite(c, S.chest('r2a', rung), S.W / 2, 560 - hop, 3);
    var names = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'], cols = [S.R.COMMON, S.R.UNCOMMON, S.R.RARE, S.R.EPIC, S.R.LEGENDARY, S.R.MYTHICAL, S.R.CAL_TEAL];
    S.text(c, names[rung - 1], S.W / 2, 140, 64, cols[rung - 1], '#0a1226');
  }
};
