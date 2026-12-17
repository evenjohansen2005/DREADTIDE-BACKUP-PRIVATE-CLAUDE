"""board_r266.py: the four round-266 sea bosses (stills). python3 board_r266.py [name|all]"""
import os, sys, importlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sheet import board
B = {
 'snapjaw': ('OLD SNAPJAW', '#FF7A7A', [
   "An alligator snapping turtle the size of a longboat that lives on wrecks (a ship's cannon has grown into its shell).   HOME SEA: THE ROTTING SHOALS",
   "GIMMICK, THE SHELL: every third turn he pulls into his shell. The captain's hits and the crew's shots bounce off (0 damage) and he heals 3% a turn.",
   "A CARD breaks the shell: BREAK. His open beak, with the lure inside, takes x2 until he closes it. (Fight rule: an immune state + the existing BREAK window.)",
   "STORY LIGHT: the lure, a glowing pink worm on his tongue, lighting the inside of the beak.  FOCAL GLOW: small gold eyes with star pupils.",
   "WEAK: the shell's scutes still read a little like bricks; the head is dark against the dark enemy hull (needs the rim)."]),
 'lionfish': ('THE RED REGENT', '#E08AFF', [
   "A lionfish the size of a sloop, standing on its fan fins like a mane of banners.   HOME SEA: THE CORAL COURT",
   "GIMMICK, THE CROWN: in stage II its crown of spines stands up and fills with venom, the tips lighting one by one. Every basic hit on it",
   "pricks the attacker back for 20% of the hit. A CARD's hit flattens the crown for 3 turns. Stage III: the full crown fires venom spines at all three (its slam).",
   "STORY LIGHT: violet venom glowing in the tips of the crown.  FOCAL GLOW: red-gold eyes.  OWN COLOUR: red and cream bands, pops against the dusk.",
   "WEAK: the spines are thin at desk size (2-3 px); the fans read as one brown mass from far away."]),
 'narwhal': ('OLD LANCE', '#A8E0FF', [
   "A hundred-year-old narwhal, a ship-killer, hauled up on our deck on its flippers; the planks of three ships are still threaded on its tusk.   HOME SEA: THE ICE ROAD",
   "GIMMICK, THE LANCE: the tusk's spiral lights a third more every turn (a 3-turn tell you can see). At full glow he CHARGES through the whole line",
   "(the slam: the captain and both crew mates). A CARD in the glow BREAKS the charge: he crashes into the rail and is OPEN for 2 s.",
   "STORY LIGHT: the ice-blue spiral of the tusk.  FOCAL GLOW: one pale, ancient eye under a scarred brow.",
   "WEAK: the body still reads a little like a seal; the tusk is long and thin at desk size; the mottled skin is busy."]),
 'isopod': ('THE TRENCH KNIGHT', '#8AF0E0', [
   "A giant deep-sea isopod in armour of its own plates, reared up on our deck, front claws raised.   HOME SEA: THE TRENCH",
   "GIMMICK, THE ROLL: in stages II-III he curls into an armoured ball (the seams blaze: immune), rolls through the line (his slam), and lands on his back",
   "with his legs up: OPEN, x2 damage for 2 s, the BREAK window. A crew mate's guard halves the roll.",
   "STORY LIGHT: cold teal light leaking from the seams between his plates.  FOCAL GLOW: huge black compound eyes ringed in white-gold.",
   "WEAK: it reads 'giant bug' before 'sea creature' for some players; the compound eye reads like a porthole."]),
}
which = sys.argv[1] if len(sys.argv) > 1 else 'all'
for name, (title, col, lines) in B.items():
    if which not in ('all', name):
        continue
    mod = importlib.import_module(name)
    img, feet, L = mod.build()
    board(title, img, feet, (L[0] + feet[0], L[1] + feet[1], col, 40), os.path.join(HERE, 'out', name + '-board.png'), title, lines)
    os.system('cp "%s" "%s"' % (os.path.join(HERE, 'out', name + '-board.png'), os.path.join(HERE, 'board-' + name + '.png')))
    print(name, img.getbbox())
