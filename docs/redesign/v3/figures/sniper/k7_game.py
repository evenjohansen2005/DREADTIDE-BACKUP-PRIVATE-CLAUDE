# sniper stage 7: the Roblox version (kit/game.py `stage`). Run: blender -b --python sniper/k7_game.py -- <work folder> [hero|small]
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import game
args = sys.argv[sys.argv.index('--') + 1:]; OUT = args[0]; SIZE = (args[1:] or ['hero'])[0]
TABLE = [  # part (name starts with), subdivision level to take it at, triangles it may keep. The first row that matches wins: longer names before shorter ones.
    ('hair', None, 3600), ('head', 1, 1500), ('nose', 1, 120), ('ear', 0, 60), ('goatee', 0, 40), ('hatbrim', 1, 500), ('hatband', 0, 120), ('hat', 1, 700), ('gogglerim', 0, 80), ('gogglelens', 0, 60),
    ('phonecap', 0, 30), ('phone', 0, 60), ('GEO-body', 0, 3000), ('shirt', 0, 1400), ('suspender', 0, 200), ('bagstrap', 0, 160), ('trcuff', 0, 110), ('trousers', 0, 2400), ('belt', 1, 200), ('fur', 1, 300),
    ('flapedge', 0, 60), ('flap', 0, 80), ('stud', 0, 20), ('bootfoot', 1, 300), ('boot', 1, 260), ('cuff', 0, 110), ('sole', 0, 70), ('band', 0, 60), ('bagflap', 0, 80), ('bagbuckle', 0, 24), ('bag', 0, 160),
    ('slinghandle', 0, 60), ('slinggrip', 0, 60), ('slingend', 0, 30), ('slingfork', 1, 160), ('slingtip', 0, 30), ('slingband', 0, 30), ('slingpad', 0, 40), ('slingyoke', 0, 40)]
FRONT = (0, 1, 0)
game.stage('sniper', OUT, os.path.join(HERE, 'game'), SIZE, TABLE, axes={'head': FRONT, 'hair': FRONT, 'hat': FRONT, 'shirt': FRONT, 'trousers': FRONT},
           density={'head': lambda c, n: 2.3 if n.y < 0 else 0.45, 'nose': 1.6, 'ear': 1.0, 'GEO-body': 1.2, 'sole': 0.45, 'hair': 0.8, 'sling': 1.1}, hides={'head': ['hair', 'hat'], 'hair': ['hat']},
           cam_at=None, turn_at=(-0.10, 0, 0.93))
