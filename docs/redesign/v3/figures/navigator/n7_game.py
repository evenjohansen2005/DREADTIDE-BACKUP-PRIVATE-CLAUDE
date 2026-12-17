# navigator stage 7: the Roblox version (kit/game.py `stage`). Run: blender -b --python navigator/n7_game.py -- <work folder> [hero|small]
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import game
args = sys.argv[sys.argv.index('--') + 1:]; OUT = args[0]; SIZE = (args[1:] or ['hero'])[0]
TABLE = [  # part (name starts with), subdivision level to take it at, triangles it may keep
    ('hair', None, 7200), ('head', 1, 1400), ('ear', 0, 60), ('GEO-body', 0, 2200), ('top', 0, 1900), ('stripe', 0, 300), ('skirt', 1, 1500), ('belt', 1, 220), ('buckle', 0, 120), ('pouchflap', 0, 60), ('pouch', 0, 90), ('clasp', 0, 24), ('heel', 0, 40), ('bootbtn', 0, 24),
    ('maptube', 0, 150), ('tubecap', 0, 60), ('bootfoot', 1, 300), ('boot', 1, 300), ('cuff', 0, 110), ('sole', 0, 70), ('bangle', 0, 110), ('strap', 0, 90), ('dial', 0, 60), ('glass', 0, 60),
    ('staffjoint', 0, 60), ('staffend', 0, 40), ('staff', 0, 80)]
FRONT = (0, 1, 0)
game.stage('navigator', OUT, os.path.join(HERE, 'game'), SIZE, TABLE, axes={'head': FRONT, 'hair': FRONT, 'top': FRONT, 'skirt': FRONT},
           density={'head': lambda c, n: 2.3 if n.y < 0 else 0.45, 'ear': 1.0, 'GEO-body': 1.25, 'sole': 0.45, 'hair': 0.9, 'staff': 1.1}, hides={'head': ['hair']},
           cam_at=(0.04, 0, 0.93), turn_at=(0, 0, 0.84))
