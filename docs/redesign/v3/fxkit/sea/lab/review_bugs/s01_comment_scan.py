# finds a // comment inside a long one-line statement that is followed by text that looks like code (a swallowed statement)
import re, sys, os
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
for f in ['sea.js', 'logpage.js', 'inventory.js', 'quests.js', 'bait.js', 'secrets.js', 'deepsets.js', 'weather.js', 'pix.js', 'ui.js', 'scenery.js', 'creatures.js']:
    for n, line in enumerate(open(os.path.join(here, f), encoding='utf8'), 1):
        # strip strings and regex roughly, then block comments
        s = re.sub(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"", "''", line)
        s = re.sub(r"/\*.*?\*/", "", s)
        i = s.find('//')
        if i < 0: continue
        tail = s[i + 2:]
        code = s[:i].strip()
        if not code: continue
        # code-looking: an assignment / call ending with ; or a brace
        if re.search(r"[A-Za-z_$\]\)]\s*(=|\+=|-=|\+\+|--)\s*[^=]|\w\(.*\);|;\s*\w+\s*[=(.]|\}\s*$|\{\s*$|\bawait\b|\breturn\b [\w(]", tail):
            print(f, n, '::', tail.strip()[:230])
