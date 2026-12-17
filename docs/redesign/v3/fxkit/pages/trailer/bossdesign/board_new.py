"""board_new.py: boards for the two new sea bosses (stills only)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import board
import moray, mantis
which = sys.argv[1] if len(sys.argv) > 1 else 'both'
if which in ('moray', 'both'):
    img, feet, L = moray.build()
    board('GRANDMOTHER MORAY', img, feet, (L[0] + feet[0], L[1] + feet[1], '#FFB040', 40), 'out/moray-board.png', 'GRANDMOTHER MORAY', [
        "A moray eel as long as our ship, coiled on the deck, rising like a cobra.   HOME SEA: THE WRECK REEF",
        "GIMMICK: THE SECOND JAW. When her mouth opens, a second jaw shoots out of her throat and drags the nearest crew mate toward the lantern",
        "in her belly; hit the glowing throat before it closes and she spits them out (and the lantern dims one step).",
        "STORY LIGHT: the ship's lantern she swallowed whole, glowing amber through her throat.  FOCAL GLOW: small cold eyes.",
        "SEA CREATURE FIRST: coils, dorsal fin, needle teeth, net-patterned skin; the wreck she came from is a snapped spar and rope in her coils.",
        "WEAK: the second jaw is barely visible in the still (it is the animation's moment); the skin pattern is busy at desk size."])
    os.system('cp out/moray-board.png board-moray.png')
if which in ('mantis', 'both'):
    img, feet, L = mantis.build()
    board('BLUNDERBUSS', img, feet, (L[0] + feet[0], L[1] + feet[1], '#A8D8FF', 40), 'out/blunderbuss-board.png', 'BLUNDERBUSS', [
        "A pistol shrimp the size of a longboat. One claw bigger than its whole body.   HOME SEA: THE SNAPPING SHALLOWS",
        "GIMMICK: THE SNAP. The hammer cocks (a 1-second tell, the socket charging white), then it SNAPS: a bubble of boiling water and light",
        "bursts across one lane of the deck. Hit the claw while it charges to make it snap early and stun itself. (Real pistol shrimp do this.)",
        "STORY LIGHT: the charge in the claw's socket, white-blue.  FOCAL GLOW: the eyes glaring from under its hood.",
        "SEA CREATURE FIRST: shrimp segments, fan tail, antennae; a cutlass stuck in its shell from a crew that tried.",
        "WEAK: the body still reads a little like a caterpillar; the walking legs are thin; the hood/head area is busy."])
    os.system('cp out/blunderbuss-board.png board-blunderbuss.png')
