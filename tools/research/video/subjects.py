#!/usr/bin/env python3
"""subjects.py (brief 319-R, wave 2): code each video's SUBJECT from its caption (keyword rules, written by hand
after reading all 1,016 captions; a rule, not a judgement of the picture) and summarise per subject, WITHIN creator.

  subjects.py <videos_raw.csv> <videos_out.csv>   -> adds subject, flags, creator_kind; prints the tables

Within-creator measure: views_vs_creator_median (a video's views / its creator's median over the same listing),
so a 7M-follower news account and a 500-follower dev count the same. Median over videos of that ratio per subject.
"""
import csv, re, statistics, sys, collections

# creator kinds (by reading their captions): DEV = posts about a game he/she makes; NEWS = covers other people's games;
# PLAYER = plays games; OFF = not Roblox (excluded from Roblox tables)
KIND = {
 "zippythedev": "DEV", "_luigi826_": "DEV", "calamityrblx": "DEV", "pieceadventures": "DEV", "rbxdevalex": "DEV",
 "xsogon": "DEV", "glazinggorillagames": "DEV", "robloxsquidblox": "DEV", "hotwokstudios": "DEV", "skydev14": "DEV",
 "lefartus_studios": "DEV", "tomategatoxide": "DEV", "chrollo_blox": "DEV", "invversedd": "DEV", "sabissooo": "DEV",
 "xertwel": "DEV", "joinrfx": "DEV", "jl_gfoz": "DEV", "olap0679": "DEV", "devbloxcommunity": "DEV", "cosmiellee": "DEV",
 "mygame43.rblx": "NEWS", "rvgrim": "NEWS", "bushidof": "NEWS", "the_goaton": "NEWS", "vermpray": "NEWS",
 "whoisnikkx": "NEWS", "xlayoox": "NEWS", "edgamermaker": "NEWS", "benkucremoso": "NEWS", "dakreekcraft": "NEWS",
 "neerfneerf": "NEWS", "remkaiohyt": "NEWS", "king_luffyyt": "PLAYER", "lonthelast": "PLAYER", "0megaex": "PLAYER", "yoyo_ricochet": "PLAYER",
 "powblo_fr": "OFF", "cityburg": "OFF",
}

R = lambda p: re.compile(p, re.I)
RULES = [  # first match wins
 ("concept-fake", R(r"fan ?made|fanmade|concepts? for|redesigns? concept|leaked .*model|\bconcept\b")),
 ("concept-ask", R(r"should (i|we) (add|put)|what (other|else) .*add|would you play|drop ideas|your ideas|your (item )?suggestions|how should we call|let me know|lmk|comment (down|your)|vote")),
 ("pull", R(r"\bpull|spin|summon|reroll|rarest|jackpot|lucky throw|capsule|pity|\bsecret\b|0\.01%|1%|mythic|unique|shiny|getting .*star|obtain|was this lucky|godly pet|op pet|top secret pet")),
 ("news-drama", R(r"sued|deleted|death threats|toxic|cooked|opinions|roblox (is|has|players|now|announced|changed|finally|'s new|’s new|break|anime pixel)|ads|lie|lying|truth|reported|hypocritical|sold|botted|delayed|worst|killing|screw|honest review|content creat|stopped|cash grab|made from roblox|money|betray|incident|flop|mistake|new low|nobody asked|is buns|world record|banning|protest|gift|free\b")),
 ("devlog-day", R(r"\bday\s*\d+|devlog|developing|making (my|a|our)|making my own|i've added|i added|i've made|we added|i started|my (new|upcoming) .*game|my .*game so far|i finally built|worked on|working on|testing the|first attempt|added the|made some")),
 ("time-word", R(r"today|tomorrow|tmr|this (week|weekend|friday|saturday|summer|month)|in a week|\bdrops?\b|dropping|releas|out now|out early|playable right now|playtest|public test|tester|testing|coming soon|out on the|\bsoon\b|upcoming|in \d+ days|is here|finally here|is out|game out")),
 ("power-boss-showcase", R(r"showcase|moveset|technique|\bboss|damage|dmg|\bop\b|overpowered|busted|awakening|skill ?set|skills|build\b|breathing|domain|sorcery|max level|effect|giant|statue|black hole|magic|stand|insane|crazy|peak|cinema|looks|gameplay|combat")),
 ("guide-codes-list", R(r"codes?\b|how to|guide|tips|tier list|top \d|best way|farm|fastest way|tutorial|custom material|realistic|road in|fog in|disable|gap fill|in seconds|few seconds|hold alt|easy")),
 ("update-event", R(r"update|event|halloween|christmas|new map|sneak|rework|is back|return|trailer|new (fruit|skin|stand|pet|fighting)")),
 ("spotlight-new-game", R(r"this (new )?.*game|new .*game|este juego|juego de roblox|juego m[aá]s|is (really|actually) (something|fun|decent|peak)|best .*game|looking for|coziest|new fav|obsessed|must try|remade|chill roblox game")),
 ("game-name-clip", R(r"game( name)?:|^quickdraw|^play consume|consume is|montage|^garganta")),
]
TIME = R(r"today|tomorrow|tmr|tonight|this (week|weekend|friday|saturday|summer|month)|in a week|in \d+ days|\d+ hours left|right now|out now|day \d+")
STAKE = R(r"never|finally|last|lost|lose|stole|lie|lying|truth|killing|banned|deleted|almost|only|left|vs\b|beat|first|before")

def subject(desc):
    for name, rx in RULES:
        if rx.search(desc):
            return name
    return "other" if desc.strip() else "no-caption"

def main(src, dst):
    rows = list(csv.DictReader(open(src)))
    for r in rows:
        d = re.sub(r"#\S+", "", r["description"])
        r["creator_kind"] = KIND.get(r["creator"], "?")
        r["subject"] = subject(d)
        r["time_word"] = int(bool(TIME.search(d)))
        r["stake_word"] = int(bool(STAKE.search(d)))
    with open(dst, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    rb = [r for r in rows if r["creator_kind"] != "OFF"]
    f = lambda x: float(x) if x not in ("", None) else None
    def table(group, title):
        print("\n" + title)
        print("%-22s %5s %6s %10s %9s %9s %7s %7s" % ("group", "n", "creat", "med views", "med x/cr", "like %", "hit>=3x", "flop<=.33"))
        g = collections.defaultdict(list)
        for r in rb: g[group(r)].append(r)
        for k, v in sorted(g.items(), key=lambda kv: -statistics.median([f(r["views_vs_creator_median"]) for r in kv[1]])):
            hit = sum(f(r["views_vs_creator_median"]) >= 3 for r in v); flop = sum(f(r["views_vs_creator_median"]) <= 1/3 for r in v)
            print("%-22s %5d %6d %10d %9.2f %9.2f %6d%% %6d%%" % (k, len(v), len({r["creator"] for r in v}),
                  statistics.median([int(r["views"]) for r in v]), statistics.median([f(r["views_vs_creator_median"]) for r in v]),
                  statistics.median([f(r["like_rate_pct"]) for r in v if f(r["like_rate_pct"]) is not None]), 100*hit//len(v), 100*flop//len(v)))
    table(lambda r: r["subject"], "BY SUBJECT (Roblox creators only)")
    table(lambda r: r["creator_kind"] + " " + r["subject"], "BY CREATOR KIND x SUBJECT")
    table(lambda r: r["creator_kind"] + (" time word" if r["time_word"] == 1 else " no time word"), "KIND x TIME WORD")
    table(lambda r: "time word" if r["time_word"] == 1 else "no time word", "TIME WORD IN CAPTION")
    table(lambda r: "stake word" if r["stake_word"] == 1 else "no stake word", "STAKE WORD IN CAPTION")
    def lb(r):
        d = f(r["duration_s"]) or 0
        return "<10s" if d < 10 else "10-19s" if d < 20 else "20-34s" if d < 35 else "35-70s" if d <= 70 else ">70s"
    table(lb, "LENGTH")
    table(lambda r: r["creator_kind"] + " " + lb(r), "KIND x LENGTH")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
