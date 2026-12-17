#!/usr/bin/env python3
"""DREADTIDE Discord server setup (Opus 5.5, 2026-12-16, owner entry 228: "make my discord server ... add the logo and whatnot").

Talks to Discord's REST API through curl. The token is NEVER in this file: the session's network proxy adds the real
"Authorization: Bot <token>" for discord.com (a network secret saved on the environment); we send a dummy.

Idempotent: everything is found by name first and only created when missing, so it can be re-run safely.
Nothing is deleted. The server's default #general / General voice are MOVED into the new layout and renamed;
empty default categories ("Text Channels", "Voice Channels") are removed only with --tidy.

  python3 tools/discord/setup.py --check            # who am I, which servers (no changes)
  python3 tools/discord/setup.py --icon L2          # full setup, Kraken icon (L3 = Anchor)
  python3 tools/discord/setup.py --icon L3 --only icon
"""
import argparse, base64, json, os, subprocess, sys, time

API = 'https://discord.com/api/v10'
HERE = os.path.dirname(os.path.abspath(__file__))

def call(method, path, body=None, form=None, quiet=False):
    for attempt in range(6):
        cmd = ['curl', '-sS', '-X', method, API + path, '-H', 'Authorization: Bot dummy',
               '-H', 'User-Agent: DiscordBot (https://discord.com, 1.0)', '-w', '\n%{http_code}', '--max-time', '60']
        if form:
            for k, v in form:   # text fields go as --form-string (a ';' or '@' in the text broke -F: pack #12)
                cmd += (['-F', f'{k}={v}'] if str(v).startswith('@') and k.startswith('files') else ['--form-string', f'{k}={v}'])
        elif body is not None:
            cmd += ['-H', 'Content-Type: application/json', '--data-binary', '@-']
        r = subprocess.run(cmd, input=(json.dumps(body).encode() if body is not None and not form else None), capture_output=True)
        out = r.stdout.decode(errors='replace'); txt, _, code = out.rpartition('\n'); code = int(code or 0)
        if code == 429:
            try: wait = float(json.loads(txt).get('retry_after', 2))
            except Exception: wait = 2
            time.sleep(wait + 0.2); continue
        if code >= 400:
            if not quiet: print(f'  ! {method} {path} -> {code} {txt[:300]}')
            return None
        time.sleep(0.25)
        return json.loads(txt) if txt.strip() else {}
    return None

# ---------------------------------------------------------------- the layout
GOLD, TEAL, RED, PURPLE, BLUE, FOAM = 0xFFD23C, 0x19D3C5, 0xFF2E63, 0xB455FF, 0x3D8BFF, 0xE8FFF9
P = dict(VIEW=1 << 10, SEND=1 << 11, ADMIN=1 << 3, KICK=1 << 1, BAN=1 << 2, MANAGE_MSG=1 << 13, MUTE=1 << 22, DEAF=1 << 23,
         MOVE=1 << 24, NICKS=1 << 27, TIMEOUT=1 << 40, PUB_THREADS=1 << 35, PRIV_THREADS=1 << 36, SEND_THREADS=1 << 38,
         CONNECT=1 << 20)
ROLES = [  # (name, colour, hoist, mentionable, permissions)
    ('Captain', GOLD, True, False, P['ADMIN']),
    ('First Mate', TEAL, True, True, P['KICK'] | P['BAN'] | P['MANAGE_MSG'] | P['MUTE'] | P['DEAF'] | P['MOVE'] | P['NICKS'] | P['TIMEOUT']),
    ('Content Creator', RED, True, False, 0),
    ('Playtester', PURPLE, True, False, 0),
    ('Sneak Peek Pings', BLUE, False, True, 0),
]
READ_ONLY, PRIVATE = 'read-only', 'private'
LAYOUT = [  # (category, [(name, type, topic, mode)]) ; type 0 text, 2 voice
    ('⚓ START HERE', [
        ('👋・welcome', 0, 'Welcome aboard. DREADTIDE is a pirate game coming to Roblox.', READ_ONLY),
        ('📜・rules', 0, 'Read before you post.', READ_ONLY),
        ('📣・announcements', 0, 'News about DREADTIDE, first.', READ_ONLY),
        ('👀・sneak-peeks', 0, 'Clips and pictures from the game, before anyone else sees them.', READ_ONLY),
    ]),
    ('🏴‍☠️ THE TAVERN', [
        ('💬・general', 0, 'Say hi to the crew.', None),
        ('😂・memes', 0, 'Pirate memes. Keep them clean.', None),
        ('🎨・fan-art', 0, 'Draw the crew, the bosses, the sea.', None),
        ('🎬・your-clips', 0, 'Made a video about DREADTIDE? Post it here.', None),
    ]),
    ('🦑 DREADTIDE', [
        ('🎰・luck-talk', 0, 'Chests, rarities, the luck counter. What would you roll?', None),
        ('👹・boss-talk', 0, 'Which boss should we fight next?', None),
        ('💡・ideas', 0, 'Ideas for the game. The best ones might make it in.', None),
    ]),
    ('🔊 VOICE', [
        ('🍺 Tavern', 2, None, None),
        ("🔭 Crow's Nest", 2, None, None),
    ]),
    ('🔒 CREW QUARTERS', [
        ('🛠・mod-chat', 0, 'Captain and First Mates only.', PRIVATE),
        ('📋・bot-log', 0, 'Server updates from Discord.', PRIVATE),
    ]),
]
WELCOME = """# Welcome aboard, crew 🏴‍☠️
**DREADTIDE** is a pirate game coming to **Roblox**.
Fight bosses on your own deck, open chests, and chase ridiculous luck.

🎬 Found us on TikTok? You are early. Sneak peeks land in <#{peeks}> first.
📜 Read <#{rules}>, then say hi in <#{general}>.
💡 Got an idea for the game? Drop it in <#{ideas}>.

📱 New videos on TikTok: **@dreadtide.game** → https://www.tiktok.com/@dreadtide.game
⚓ **Coming soon.** Stay on deck."""
RULES = """# 📜 Rules of the ship
**1.** Be kind. No harassment, hate, slurs or bullying.
**2.** No spam, scams or self-promo (your DREADTIDE videos go in <#{clips}>).
**3.** Keep it safe for everyone: no NSFW, no gore.
**4.** Never share personal info, yours or anyone's: no passwords, addresses or real names.
**5.** No buying, selling or trading accounts or Robux.
**6.** Follow Discord's Terms of Service and Community Guidelines, and Roblox's Community Standards.
**7.** First Mates (mods) have the final word.

Break the rules and you walk the plank. 🦈"""
WELCOME_SCREEN = 'A pirate game coming to Roblox. Bosses on your deck, chests, ridiculous luck.'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--check', action='store_true'); ap.add_argument('--guild'); ap.add_argument('--icon', default='L2')
    ap.add_argument('--name', default=None, help='rename the server (default: keep its name)')
    ap.add_argument('--tidy', action='store_true'); ap.add_argument('--only', default='')
    ap.add_argument('--no-community', action='store_true'); ap.add_argument('--no-messages', action='store_true')
    a = ap.parse_args()

    me = call('GET', '/users/@me')
    if not me: sys.exit('No access: the Discord token is not reaching discord.com (401). Is the network secret saved on this environment?')
    print(f'bot: {me["username"]} (id {me["id"]})')
    guilds = call('GET', '/users/@me/guilds') or []
    for g in guilds: print(f'  server: {g["name"]} (id {g["id"]})')
    invite_bot = f'https://discord.com/oauth2/authorize?client_id={me["id"]}&scope=bot&permissions=8'
    if not guilds: print(f'The bot is in no server. Invite it: {invite_bot}'); return
    if a.check: return
    if a.guild: g = next(x for x in guilds if x['id'] == a.guild)
    elif len(guilds) == 1: g = guilds[0]
    else: sys.exit('Several servers: pass --guild <id>')
    gid = g['id']; G = call('GET', f'/guilds/{gid}')
    only = set(a.only.split(',')) - {''}
    want = lambda k: not only or k in only

    # 1. icon + safety settings
    if want('icon'):
        png = os.path.join(HERE, f'icon-{a.icon}.png')
        body = {'icon': 'data:image/png;base64,' + base64.b64encode(open(png, 'rb').read()).decode()}
        if want('settings') or not only:
            body.update(verification_level=max(1, G.get('verification_level', 0)), default_message_notifications=1, explicit_content_filter=2)
        if a.name: body['name'] = a.name
        print('icon/settings:', 'ok' if call('PATCH', f'/guilds/{gid}', body) is not None else 'FAILED')

    # 2. roles
    roles = {r['name']: r for r in call('GET', f'/guilds/{gid}/roles') or []}
    if want('roles'):
        for name, colour, hoist, ment, perms in ROLES:
            if name in roles: print(f'role {name}: exists'); continue
            r = call('POST', f'/guilds/{gid}/roles', {'name': name, 'color': colour, 'hoist': hoist, 'mentionable': ment, 'permissions': str(perms)})
            if r: roles[name] = r; print(f'role {name}: created')
        cap = roles.get('Captain')
        if cap and G.get('owner_id'):
            call('PUT', f'/guilds/{gid}/members/{G["owner_id"]}/roles/{cap["id"]}', quiet=True)

    # 3. categories + channels (reuse by name; move the default #general / General voice in)
    chans = call('GET', f'/guilds/{gid}/channels') or []
    byname = lambda n, t=None: next((c for c in chans if c['name'] == n and (t is None or c['type'] == t)), None)
    staff = [roles[n]['id'] for n in ('Captain', 'First Mate') if n in roles]
    def overwrites(mode):
        if mode == READ_ONLY:
            return [{'id': gid, 'type': 0, 'deny': str(P['SEND'] | P['PUB_THREADS'] | P['PRIV_THREADS'] | P['SEND_THREADS']), 'allow': '0'}] + \
                   [{'id': s, 'type': 0, 'allow': str(P['SEND']), 'deny': '0'} for s in staff]
        if mode == PRIVATE:
            return [{'id': gid, 'type': 0, 'deny': str(P['VIEW']), 'allow': '0'}] + \
                   [{'id': s, 'type': 0, 'allow': str(P['VIEW'] | P['SEND']), 'deny': '0'} for s in staff] + \
                   [{'id': me['id'], 'type': 1, 'allow': str(P['VIEW'] | P['SEND']), 'deny': '0'}]
        return []
    made = {}
    if want('channels'):
        pos = 0
        for cat, items in LAYOUT:
            c = byname(cat, 4)
            catmode = PRIVATE if any(m == PRIVATE for *_, m in items) else None
            if not c:
                c = call('POST', f'/guilds/{gid}/channels', {'name': cat, 'type': 4, 'position': pos, 'permission_overwrites': overwrites(catmode)})
                if c: chans.append(c); print(f'category {cat}: created')
            if not c: continue
            pos += 1
            for name, typ, topic, mode in items:
                ex = byname(name, typ)
                if not ex and name == '💬・general': ex = byname('general', 0)   # the server's default channel: keep its history, rename it
                if not ex and name == '🍺 Tavern': ex = byname('General', 2)
                body = {'name': name, 'parent_id': c['id'], 'permission_overwrites': overwrites(mode)}
                if topic and typ == 0: body['topic'] = topic
                if ex:
                    r = call('PATCH', f'/channels/{ex["id"]}', body); made[name] = ex
                    print(f'  {name}: {"updated" if r is not None else "update FAILED"}')
                else:
                    r = call('POST', f'/guilds/{gid}/channels', dict(body, type=typ))
                    if r: chans.append(r); made[name] = r; print(f'  {name}: created')
    else:
        for cat, items in LAYOUT:
            for name, typ, *_ in items:
                ex = byname(name, typ)
                if ex: made[name] = ex
    if a.tidy:
        chans = call('GET', f'/guilds/{gid}/channels') or chans
        for n in ('Text Channels', 'Voice Channels'):
            c = byname(n, 4)
            if c and not any(x.get('parent_id') == c['id'] for x in chans):
                call('DELETE', f'/channels/{c["id"]}'); print(f'removed empty default category {n}')

    ids = {k: v['id'] for k, v in made.items()}
    # 4. community: welcome screen, rules channel, real announcement channel
    if want('community') and not a.no_community and all(k in ids for k in ('📜・rules', '📋・bot-log')):
        feats = set(G.get('features', []))
        if 'COMMUNITY' not in feats:
            r = call('PATCH', f'/guilds/{gid}', {'features': sorted(feats | {'COMMUNITY'}), 'rules_channel_id': ids['📜・rules'],
                                                'public_updates_channel_id': ids['📋・bot-log'], 'verification_level': max(1, G.get('verification_level', 0)),
                                                'explicit_content_filter': 2, 'default_message_notifications': 1})
            print('community:', 'enabled' if r is not None else 'FAILED (skipped)')
        if '📣・announcements' in ids:
            call('PATCH', f'/channels/{ids["📣・announcements"]}', {'type': 5}, quiet=True)
        ws = [(k, d, e) for k, d, e in [('👋・welcome', 'Start here', '👋'), ('👀・sneak-peeks', 'See the game first', '👀'),
                                        ('💬・general', 'Say hi to the crew', '💬'), ('💡・ideas', 'Ideas for the game', '💡')] if k in ids]
        r = call('PATCH', f'/guilds/{gid}/welcome-screen', {'enabled': True, 'description': WELCOME_SCREEN,
                 'welcome_channels': [{'channel_id': ids[k], 'description': d, 'emoji_name': e} for k, d, e in ws]}, quiet=True)
        print('welcome screen:', 'set' if r is not None else 'skipped (needs Community)')

    # 5. welcome + rules messages (once), pinned; the logo image with the welcome
    if want('messages') and not a.no_messages and all(k in ids for k in ('👋・welcome', '📜・rules', '👀・sneak-peeks', '💬・general', '💡・ideas', '🎬・your-clips')):
        for key, text, img in (('👋・welcome', WELCOME.format(peeks=ids['👀・sneak-peeks'], rules=ids['📜・rules'], general=ids['💬・general'], ideas=ids['💡・ideas']), True),
                               ('📜・rules', RULES.format(clips=ids['🎬・your-clips']), False)):
            hist = call('GET', f'/channels/{ids[key]}/messages?limit=20') or []
            if any(m.get('author', {}).get('id') == me['id'] for m in hist): print(f'{key}: message already there'); continue
            if img:
                logo = os.path.join(HERE, f'banner-{a.icon}.png')
                if not os.path.exists(logo): logo = os.path.join(HERE, f'icon-{a.icon}.png')
                m = call('POST', f'/channels/{ids[key]}/messages', form=[('payload_json', json.dumps({'content': text})), ('files[0]', '@' + logo)])
            else:
                m = call('POST', f'/channels/{ids[key]}/messages', {'content': text})
            if m: call('PUT', f'/channels/{ids[key]}/pins/{m["id"]}', quiet=True); print(f'{key}: posted + pinned')

    # 6. a permanent invite link for the TikTok bio
    if '👋・welcome' in ids and want('invite'):
        inv = call('POST', f'/channels/{ids["👋・welcome"]}/invites', {'max_age': 0, 'max_uses': 0, 'unique': False})
        if inv: print(f'INVITE LINK (for the bio): https://discord.gg/{inv["code"]}')
    print('done.')

if __name__ == '__main__':
    main()
