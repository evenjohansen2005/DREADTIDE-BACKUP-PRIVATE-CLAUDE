#!/usr/bin/env python3
"""DREADTIDE economy v1, rough multi-day simulation (brief 284, run R6). Standard library only.

What it does: plays N simulated players per PROFILE for D days. Each day has an overnight AFK claim and one
active session of a random length, split into 15-minute ticks of fighting or fishing. Every currency and
material is tracked as income by source, spending by sink, and stock. At the end it prints snapshots, the
walls (what blocked the next forge step) and the piles (stock measured in days of income).

Numbers: every price, rate and cost comes from docs/atlas/ECONOMY-B.md (v1) unless the knob says GUESS.
Chest type odds, rarity step odds, grade odds, weapon damage and grade multipliers come from
docs/redesign/v3/fxkit/pages/fight/lab/reveal4v2/model.js. The sea difficulty curve, the power formula,
crew/enchant/awaken power and the player's spending choices are MY GUESSES (needed to run at all).

Run:  python3 sim.py               (default: 5 profiles x 60 players x 90 days, seed 284)
      python3 sim.py --days 30 --players 20 --seed 7
      python3 sim.py --knob VIP_GEMS_PER_DAY=25 --knob ENCHANT_FOLLOWS_TRANSFER=1
Brief 286 (2026-12-17) added, all off by default so v1 runs exactly as before:
      --knob CLIMB=slow          the slower chest climb (SLOW_SHARES, SLOW_GATE, SLOW_TOP)
      --knob REWARDS=286         the daily + pass of docs/atlas/economy/rewards-286.json (no weapon chests; luck potions,
                                 tickets, gems, hours of gain, the 30-tier pass with its quests); prints pass-tier days
      --values                   every daily and pass reward in minutes of normal play, and the premium value check
      The exact runs are listed in docs/atlas/economy/REWARDS-286.md (section G).
Brief 292 (2026-12-17) added, also off by default:
      --knob CLIMB=hook          the first-session table (HOOK_SHARES, HOOK_HAZ) + the first-session script: the first fight
                                 chest is a DIAMOND (RARE certain), the first boss (HOOK_BOSS_MIN of play) drops a DEEP-SEA
                                 (LEGENDARY certain); both keep that type's own odds above the floor
      --profiles roblox          MEDIAN (17 min a day, 2 sessions), ENGAGED (1 h), GRINDER (3 h) instead of R6's five; prints the
                                 PACE table: first RARE..CALAMITY in MINUTES OF PLAY and in DAYS, and the share reached by day 1/7/30
      --knob AFK_PER_SESSION=1   each session claims its own AFK haul (capped per claim) instead of one claim a day
      The exact runs are listed in docs/atlas/economy/PACE-292.md.
"""
import argparse
import math
import random
import statistics as st
from collections import defaultdict

# ---------------------------------------------------------------- KNOBS (one place, COMMON rule 8)
K = dict(
    CHESTS_PER_HOUR=36,            # FACT chain-sim planning rate (boss kills = chests)
    AFK_RATE=0.30,                 # ECONOMY-B: AFK pays 30% of the active rate
    AFK_CAP_H=8, AFK_CAP_VIP_H=16,  # DECISIONS 02:44
    DOUB_BASE=12000, DOUB_PER_SEA=1500,   # doubloons per active hour = base + per_sea x sea (B 5)
    FISH_DOUB_PER_H=15000, FISH_COMMON_PER_H=40, FISH_RARE_PER_H=2,   # B 2 / 5
    RELIC_PER_KILL=1 / 40, IRON_PER_KILL=1, MAT_PER_KILL=1, MAT_FARM_MULT=2,
    CORE_HUNTS_PER_DAY=3,
    # gems, free (B 5/6)
    DAILY_GEMS=20, QUEST_GEMS=10, QUESTS=3, PASS_FREE_GEMS_SEASON=300, GUILD_GEMS_MONTH=400,
    SEASON_DAYS=28, DAY7_RUBY_KEY=1,
    VIP_GEMS_PER_DAY=10,           # B's change (catalogue had 25)
    CLUB_GEMS_PER_DAY=40,
    PASS_PREMIUM_GEMS_SEASON=600,  # GUESS: the premium track's rerolls/potions valued as gems
    PASS_PREMIUM_RUBY_KEYS=6,      # GUESS
    # forge (B 3a-3e)
    UPG_SUCCESS=[1, 1, 1, 1, 1, .80, .65, .50, .40, .30],
    UPG_RELICS=[0, 0, 0, 0, 0, 1, 1, 2, 2, 2], UPG_CORE_AT_10=1,
    HEAT=0.10, DMG_PER_LEVEL=0.06,
    RARITY_COST_MULT=[0.25, 0.5, 1, 2, 4, 8, 16],
    SURE_HAMMER=[0, 0, 0, 0, 0, 60, 100, 160, 240, 400],
    TRANSFER_GEMS=150, FREE_TRANSFER_LOSS=2,
    ENCHANT=[(40, 0, 0, 20000), (150, 2, 0, 80000), (400, 5, 1, 250000)],  # (material, relics, cores, doubloons)
    ENCHANT_POWER=[1.0, 1.10, 1.20, 1.35],      # GUESS
    DOUBLE_ON_AFK=1,               # B/catalogue: DOUBLE pays x2 on ALL play, AFK included
    ENCHANT_FOLLOWS_TRANSFER=0,    # B is silent; 0 = enchant is lost when the main weapon is replaced
    REROLL_GEMS=50, LOCK_GEMS=40, LOCK_SCRAP=300, TIDE_MARKS_A=30, TIDE_MARKS_S=100, SCRAP_PER_REROLL=5,
    TEMPER_SCRAP=[50, 100, 200, 400],          # F->E, E->D, D->C, C->B
    AWAKEN_DOUB=[1e6, 2e6, 4e6, 8e6, 16e6], AWAKEN_CORES=[1, 2, 3, 4, 5], AWAKEN_RARE_GOODS=[10, 20, 30, 40, 50],  # goods GUESS
    AWAKEN_RARITY_MULT={4: 1, 5: 2, 6: 4}, AWAKEN_POWER=0.06,   # power GUESS
    SHIP_MAT_PER_IRON=10, SHIP_IRON_PER_RELIC=20, SHIP_FEE=500,  # fee GUESS
    CREW_ROLL=100, CREW_ROLL10=900, CREW_ODDS=[0.70, 0.25, 0.045, 0.005], CREW_PITY=80,
    CREW_BONUS=[0.10, 0.20, 0.35, 0.55],       # GUESS: RARE EPIC LEG MYTH share of power added
    CREW_LEVEL_COST=1500, CREW_LEVEL_MAX=50, CREW_LEVEL_POWER=0.02, CREW_STAR_POWER=0.15,
    CREW_SLOT3_SEA=12,
    ROD_LEVELS=10, ROD_DOUB=10000, ROD_COMMON=150, ROD_RARE=5,  # GUESS: B names rods as a sink, gives no price
    # salvage per rarity (GUESS, tuned so the averages match B: ~310 doubloons, ~6 scrap per chest)
    SALV_DOUB=[40, 120, 330, 1000, 2500, 6000, 20000], SALV_SCRAP=[2, 4, 8, 16, 30, 60, 150],
    SALV_IRON=[0, 0, 0, 1, 2, 3, 3],
    # sea curve (GUESS): power needed for sea s = SEA_BASE x SEA_GROWTH^(s-1); at least SEA_MIN_H active hours a sea
    SEA_BASE=100, SEA_GROWTH=1.17, SEA_MIN_H=0.5,
    # ---- brief 286 (2026-12-17): the slow climb, luck potions, and the daily + pass rewards. The defaults keep v1 exactly.
    CLIMB='v1',                    # 'v1' = model.js tables; 'slow' = the SLOW_* tables below (fight chests only; see REWARDS-286.md)
    SLOW_SHARES=[0.8787, 0.10, 0.02, 0.001, 0.00025, 0.00005],   # REGULAR GOLD DIAMOND RUBY DEEP-SEA KRAKEN'S, how often a boss drops each
    SLOW_GATE=0.32,                # x on the EPIC->LEGENDARY step of REGULAR, GOLD, DIAMOND (keyed chests RUBY..KRAKEN'S keep model.js insides)
    SLOW_TOP=[0.20, 0.30],         # the LEGENDARY->MYTHICAL and MYTHICAL->CALAMITY steps of REGULAR, GOLD, DIAMOND
    MAX_LUCK=25, LUCK_LID_TOP=0.5, # DECISIONS 03:53 #3: L_eff = min(L, MAX, 0.5 / reach[top]); reach'[k] = min(1, L_eff x reach[k])
    REWARDS='v1',                  # 'v1' = R6's rewards; '286' = docs/atlas/economy/rewards-286.json (daily + pass, no weapon chests)
    REWARDS_FILE='',               # '' = ../rewards-286.json next to this folder
    FISH_PER_H=50,                 # GUESS: fish caught per fishing hour (only for the weekly "CATCH 50 FISH" quest)
    # --values (brief 286): how a reward is turned into MINUTES OF NORMAL PLAY
    VAL_MIN_PER_GEM=0.5,           # CAT: a LUCK x2 15-min potion costs 30 gems and adds 15 minutes' worth of rare pulls
    VAL_AFK_RATE=0.15,             # DECISIONS 03:53 #10: 1 HOUR OF YOUR GAIN (an AFK hour) = 15% of an hour of fighting = 9 min
    VAL_PEARL_MIN=60,              # GUESS: one BLACK PEARL = about an hour of fishing (R6: "about one fishing hour per awaken star")
    GEM_PRICE={'grade_reroll': 50, 'fruit_reroll': 75, 'crew_reroll': 100, 'lock': 120, 'sure_hammer': 160},   # CAT; SURE HAMMER = B's +8 price (GUESS)
    LOOK_ROBUX={'name': 49, 'emote': 49, 'title': 49, 'flag': 49, 'effect': 249, 'outfit': 149, 'pet': 299, 'hull': 299, 'sails': 299,
                'crew': 199, 'rod': 149, 'deck': 149},   # CAT low end of each look row; rod and deck GUESS
    PACK_ROBUX_PER_GEM=399 / 470,  # CAT: the SACK, the pack nearest the pass price
    # ---- brief 292 (2026-12-17): CLIMB='hook', the table set in MINUTES OF PLAY (PACE-292.md). Each better chest makes one more rung CERTAIN.
    HOOK_SHARES=[0.60, 0.27, 0.10, 0.025, 0.004, 0.001],          # REGULAR GOLD DIAMOND RUBY DEEP-SEA KRAKEN'S, share of fight chests
    HOOK_HAZ=[[0.50, 0.40, 0.40, 0.375, 0.20, 0.0833],            # REGULAR:  RARE+ 20%, LEG+ 3%, MYTH+ 1 in 167, CALAM 1 in 2,000
              [1, 0.60, 0.4167, 0.40, 0.22, 0.0649],              # GOLD:     UNC certain, LEG+ 10%, MYTH+ 1 in 45, CALAM 1 in 700
              [1, 1, 0.60, 0.4667, 0.2143, 0.037],                # DIAMOND:  RARE certain, LEG+ 28%, MYTH+ 1 in 17, CALAM 1 in 450
              [1, 1, 1, 0.55, 0.2364, 0.024],                     # RUBY:     EPIC certain, LEG+ 55%, MYTH+ 13%, CALAM 1 in 320
              [1, 1, 1, 1, 0.18, 0.0222],                         # DEEP-SEA: LEG certain, MYTH+ 18%, CALAM 1 in 250
              [1, 1, 1, 1, 1, 0.04]],                             # KRAKEN'S: MYTH certain, CALAM 1 in 25
    HOOK_FIRST_CHEST=2,            # the type of a new player's first fight chest (2 = DIAMOND); -1 = rolled
    HOOK_FIRST_BOSS=4,             # the type the first boss drops (4 = DEEP-SEA); -1 = rolled
    HOOK_BOSS_MIN=8.0,             # minutes of play when the first boss falls
    AFK_PER_SESSION=0,             # 0 = one AFK claim a day (R6); 1 = every session claims (each claim capped)
)

RAR = ['COM', 'UNC', 'RARE', 'EPIC', 'LEG', 'MYTH', 'CALAM']
GRADES = 'FEDCBAS'
DMG = [60, 90, 160, 420, 1100, 2900, 8400]          # model.js
GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7]          # model.js
GODDS = [0.15, 0.20, 0.22, 0.20, 0.13, 0.075, 0.025]
TYPES = [(0.62, [0.45, 0.33, 0.13, 0.055, 0.095, 0.048]), (0.25, [0.80, 0.56, 0.33, 0.20, 0.095, 0.007]),
         (0.09, [1, 0.85, 0.53, 0.27, 0.16, 0.005]), (0.03, [1, 1, 0.75, 0.40, 0.20, 0.009]),
         (0.009, [1, 1, 1, 0.60, 0.24, 0.034]), (0.001, [1, 1, 1, 1, 0.50, 0.10])]
RUBY = 3

# ---------------------------------------------------------------- PROFILES
# active_h: mean active hours on a play day; fish: share of active time spent fishing; skip: chance to miss a day
# buys: list of (day, what) one-time or ('weekly', day0, what) repeats; policy: free / payer / whale
PROFILES = {
    'FREE-CASUAL': dict(active_h=0.6, fish=0.2, skip=0.30, afk_claim=0.6, guild=False, buys=[], policy='free'),
    'FREE-NORMAL': dict(active_h=1.5, fish=0.2, skip=0.10, afk_claim=1.0, guild=True, buys=[], policy='free'),
    'FREE-GRINDER': dict(active_h=4.0, fish=0.25, skip=0.03, afk_claim=1.0, guild=True, buys=[], policy='free'),
    'PAYER-$30': dict(active_h=1.5, fish=0.2, skip=0.10, afk_claim=1.0, guild=True, policy='payer',
                      buys=[(1, 'STARTER'), (2, 'VIP'), (3, 'DOUBLE'), (3, 'PASS'), (3, 'CLUB'), ('weekly', 5, 'SACK')]),
    'WHALE-$200': dict(active_h=2.5, fish=0.2, skip=0.05, afk_claim=1.0, guild=True, policy='whale',
                       buys=[(1, 'STARTER'), (1, 'VIP'), (1, 'DOUBLE'), (1, 'PASS'), (1, 'CLUB'),
                             ('weekly', 1, 'KRAKEN_HOARD')]),
}
# brief 292: the real Roblox numbers (docs/research/2026-12-13-idle-game-craft.md, GameAnalytics 2025: median 2 sessions of 6.6 min,
# 16.8 min a day). ENGAGED and GRINDER are GUESSES at 1 h and 3 h. Day 1 is always played (the install day). Free players.
PROFILES_ROBLOX = {
    'MEDIAN': dict(active_h=0.28, sessions=2, fish=0.2, skip=0.15, afk_claim=1.0, guild=False, buys=[], policy='free', day1=True),
    'ENGAGED': dict(active_h=1.0, sessions=2, fish=0.2, skip=0.10, afk_claim=1.0, guild=True, buys=[], policy='free', day1=True),
    'GRINDER': dict(active_h=3.0, sessions=3, fish=0.25, skip=0.03, afk_claim=1.0, guild=True, buys=[], policy='free', day1=True),
}
ROBUX = dict(STARTER=99, VIP=349, DOUBLE=299, PASS=449, CLUB=500, SACK=399, CHEST=799, KRAKEN_HOARD=3999)
PACK_GEMS = dict(STARTER=300, SACK=470, CHEST=1000, KRAKEN_HOARD=5800)


_SLOW = {}
_RW = {}


def RW():
    """the reward tables of brief 286 (docs/atlas/economy/rewards-286.json)"""
    if not _RW:
        import json
        import os
        f = K['REWARDS_FILE'] or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rewards-286.json')
        _RW.update(json.load(open(f)))
    return _RW


def types():
    """the chest table in use: model.js (v1) or the slow climb (brief 286)"""
    if K['CLIMB'] == 'v1':
        return TYPES
    if K['CLIMB'] == 'hook':
        return list(zip(K['HOOK_SHARES'], K['HOOK_HAZ']))
    key = (tuple(K['SLOW_SHARES']), K['SLOW_GATE'], tuple(K['SLOW_TOP']))
    if key not in _SLOW:
        t = []
        for i, (p, haz) in enumerate(TYPES):
            h = list(haz)
            if i <= 2:                                  # REGULAR, GOLD, DIAMOND: the everyday fight chests
                h[3] = h[3] * K['SLOW_GATE']
                h[4], h[5] = K['SLOW_TOP']
            t.append((K['SLOW_SHARES'][i], h))
        _SLOW[key] = t
    return _SLOW[key]


def reach_of(haz):
    out, r = [1.0], 1.0
    for h in haz:
        r *= h
        out.append(r)
    return out                                          # out[k] = chance to reach rarity k or better


def rarity_roll(R, ti=None, luck=1.0):
    T = types()
    if ti is None:
        x, ti = R.random(), 0
        for i, (p, _) in enumerate(T):
            x -= p
            if x < 0:
                ti = i
                break
    if luck > 1:                                        # the reach law (DECISIONS 03:53 #3), never per-step compounding
        reach = reach_of(T[ti][1])
        L = min(luck, K['MAX_LUCK'], K['LUCK_LID_TOP'] / reach[6]) if reach[6] > 0 else min(luck, K['MAX_LUCK'])
        u, r = R.random(), 0
        for k in range(1, 7):
            if u < min(1.0, L * reach[k]):
                r = k
        return r
    r = 0
    for k, h in enumerate(T[ti][1]):
        if R.random() < h:
            r = k + 1
        else:
            break
    return r


def climb_rates(T=None):
    """chance per fight chest to reach LEGENDARY+, MYTHICAL+, CALAMITY"""
    T = T or types()
    out = [0.0] * 7
    for p, haz in T:
        for k, v in enumerate(reach_of(haz)):
            out[k] += p * v
    return out


def grade_roll(R):
    x = R.random()
    for g, p in enumerate(GODDS):
        x -= p
        if x < 0:
            return g
    return 6


class Player:
    def __init__(self, prof, R):
        self.p, self.R = prof, R
        self.stock = defaultdict(float)
        self.inc = defaultdict(lambda: defaultdict(float))
        self.spd = defaultdict(lambda: defaultdict(float))
        self.mat = defaultdict(float)      # boss material per sea
        self.relic = defaultdict(float)    # relics per sea
        self.sea, self.sea_h = 1, 0.0
        self.w = dict(r=1, g=2, L=0, heat=0.0, ench=0, ench_boss=None, aw=0)   # starting UNCOMMON D
        self.crew = [[0, 1, 0], [0, 1, 0]]  # [rarity idx in CREW, level, stars]
        self.crew_owned = defaultdict(int)
        self.crew_pity = 0
        self.marks, self.no_s = 0, 0
        self.locks = 0
        self.vip = self.double = self.club = False
        self.pass_until = 0
        self.rod = 0
        self.robux = 0
        self.gems_earned = self.gems_bought = 0.0
        self.gems_on_lost_grades = 0.0     # gems spent on a weapon's grade that was later replaced
        self.gems_in_current_grade = 0.0
        self.mats_on_lost_enchants = 0.0
        self.blocks = defaultdict(int)
        self.swaps = 0
        self.log = {}
        # brief 286: luck potions waiting (strongest runs first, only while fighting), tickets, the daily road, the pass
        self.luckq = []                    # [[LUCK x, minutes left], ...]
        self.luck_used = 0.0               # potion minutes actually run
        self.hammers = self.grade_tix = self.crew_tix = self.fruit_tix = self.black_pearls = 0
        self.first = {}                    # rarity -> first day it dropped (any source)
        self.first_min = {}                # brief 292: rarity -> minutes of play when it first dropped (AFK hauls count at the claim)
        self.play_min = 0.0                # minutes of active play so far
        self.fight_n = 0                   # fight chests opened so far
        self.boss_done = False             # the first boss (first-session script) has dropped
        self.cur_day = 0
        self.d_pos, self.d_total, self.d_last, self.d_save_week, self.d_resets = 0, 0, 0, -1, 0
        self.xp, self.p_season = 0, 0
        self.p_claimed_f, self.p_claimed_p = set(), set()
        self.premium_season = None
        self.tier_day = {}                 # (season, tier) -> first day reached
        self.wk = dict(n=-1, claims=0, chests=0, fish_h=0.0, sea0=1, playdays=0, done=set())
        self.reward_doub = 0.0

    # ---------------- bookkeeping
    def add(self, res, amt, src):
        if amt:
            self.stock[res] += amt
            self.inc[res][src] += amt

    def pay(self, res, amt, sink):
        self.stock[res] -= amt
        self.spd[res][sink] += amt

    def add_gems(self, amt, src, bought=False):
        self.add('gems', amt, src)
        if bought:
            self.gems_bought += amt
        else:
            self.gems_earned += amt

    def pay_gems(self, amt, sink):
        self.pay('gems', amt, sink)

    def power(self):
        w = self.w
        p = DMG[w['r']] * GMUL[w['g']] * (1 + K['DMG_PER_LEVEL'] * w['L']) * K['ENCHANT_POWER'][w['ench']] * (1 + K['AWAKEN_POWER'] * w['aw'])
        slots = 3 if self.sea >= K['CREW_SLOT3_SEA'] else 2
        crew = sorted(self.crew, key=lambda c: -self.crew_val(c))[:slots]
        return p * (1 + sum(self.crew_val(c) for c in crew))

    def crew_val(self, c):
        return K['CREW_BONUS'][c[0]] * (1 + K['CREW_LEVEL_POWER'] * (c[1] - 1)) * (1 + K['CREW_STAR_POWER'] * c[2])

    def sea_req(self, s):
        return K['SEA_BASE'] * K['SEA_GROWTH'] ** (s - 1)

    # ---------------- chests and kills
    def chests(self, n, farming, src, t0=None, mins=0.0):
        R = self.R
        for i in range(n):
            if t0 is not None:
                self.play_min = t0 + mins * (i + 1) / n          # minute of play this chest opens
            ti = None
            if src == 'fights':
                self.fight_n += 1
                if K['CLIMB'] == 'hook':
                    if self.fight_n == 1 and K['HOOK_FIRST_CHEST'] >= 0:
                        ti = int(K['HOOK_FIRST_CHEST'])
                    elif not self.boss_done and self.play_min >= K['HOOK_BOSS_MIN'] and K['HOOK_FIRST_BOSS'] >= 0:
                        ti, self.boss_done = int(K['HOOK_FIRST_BOSS']), True
            self.add('iron', K['IRON_PER_KILL'], src)
            self.mat[self.farm_sea() if farming else self.sea] += K['MAT_PER_KILL'] * (K['MAT_FARM_MULT'] if farming else 1)
            self.inc['boss_mat'][src] += K['MAT_PER_KILL'] * (K['MAT_FARM_MULT'] if farming else 1)
            if R.random() < K['RELIC_PER_KILL']:
                self.relic[self.farm_sea() if farming else self.sea] += 1
                self.inc['relics'][src] += 1
            r, g = rarity_roll(R, ti, self.luck_now() if src == 'fights' else 1.0), grade_roll(R)
            if src == 'fights':
                self.wk['chests'] += 1
            self.add('chests', 1, src)
            self.consider(r, g, src)

    def farm_sea(self):
        return self.w['ench_boss'] or max(1, self.sea - 1)

    def mark_first(self, r):
        for k in range(4, r + 1):
            self.first.setdefault(k, self.cur_day)
        for k in range(2, r + 1):
            self.first_min.setdefault(k, (self.play_min, self.cur_day))

    def luck_now(self):
        """the strongest waiting potion runs for one chest's worth of fighting; the others wait"""
        if not self.luckq:
            return 1.0
        q = max(self.luckq, key=lambda x: x[0])
        step = 60.0 / K['CHESTS_PER_HOUR']
        q[1] -= step
        self.luck_used += step
        if q[1] <= 1e-9:
            self.luckq.remove(q)
        return q[0]

    def base(self, r, g):
        return DMG[r] * GMUL[g]

    def consider(self, r, g, src):
        self.mark_first(r)
        w = self.w
        keepL = w['L'] if self.p['policy'] != 'free' else max(0, w['L'] - K['FREE_TRANSFER_LOSS'])
        ench_new = w['ench'] if K['ENCHANT_FOLLOWS_TRANSFER'] else 0
        cur = self.base(w['r'], w['g']) * (1 + K['DMG_PER_LEVEL'] * w['L']) * K['ENCHANT_POWER'][w['ench']] * (1 + K['AWAKEN_POWER'] * w['aw'])
        new = self.base(r, g) * (1 + K['DMG_PER_LEVEL'] * keepL) * K['ENCHANT_POWER'][ench_new]
        if new > cur * 1.05:
            dm = K['SALV_DOUB'][w['r']] * (2 if self.double else 1)
            self.add('doubloons', dm, 'salvage')
            self.add('scrap', K['SALV_SCRAP'][w['r']], 'salvage')
            self.add('iron', K['SALV_IRON'][w['r']], 'salvage')
            if keepL and self.p['policy'] != 'free':
                if self.stock['gems'] >= K['TRANSFER_GEMS']:
                    self.pay_gems(K['TRANSFER_GEMS'], 'transfer')
                else:
                    keepL = max(0, w['L'] - K['FREE_TRANSFER_LOSS'])
            if w['ench'] and not K['ENCHANT_FOLLOWS_TRANSFER']:
                self.mats_on_lost_enchants += sum(e[0] for e in K['ENCHANT'][:w['ench']])
            self.gems_on_lost_grades += self.gems_in_current_grade
            self.gems_in_current_grade = 0
            self.w = dict(r=r, g=g, L=keepL, heat=0.0, ench=ench_new, ench_boss=w['ench_boss'] if ench_new else None,
                          aw=0)
            self.swaps += 1
        else:
            self.add('doubloons', K['SALV_DOUB'][r] * (2 if self.double else 1), 'salvage')
            self.add('scrap', K['SALV_SCRAP'][r], 'salvage')
            self.add('iron', K['SALV_IRON'][r], 'salvage')

    # ---------------- the forge
    def upg_cost(self):
        L, m = self.w['L'], K['RARITY_COST_MULT'][self.w['r']]
        n = L + 1
        return 600 * n * n * m, 4 * n * m, K['UPG_RELICS'][L], (K['UPG_CORE_AT_10'] if n == 10 else 0)

    def total_relics(self):
        return sum(self.relic.values())

    def take_relics(self, n, sink, boss=None):
        if boss is not None:
            self.relic[boss] -= n
        else:
            for s in sorted(self.relic, key=lambda s: -self.relic[s]):
                t = min(n, self.relic[s])
                self.relic[s] -= t
                n -= t
                if n <= 0:
                    break
        self.spd['relics'][sink] += n if boss is not None else 0

    def forge(self):
        st_ = self.stock
        guard = 0
        while guard < 60:
            guard += 1
            did = False
            w = self.w
            # temper to B with scrap
            if w['g'] < 4 and st_['scrap'] >= K['TEMPER_SCRAP'][w['g']]:
                self.pay('scrap', K['TEMPER_SCRAP'][w['g']], 'temper')
                w['g'] += 1
                did = True
            # upgrade
            if w['L'] < 10:
                d, fe, rl, co = self.upg_cost()
                need_ok = st_['doubloons'] >= d and st_['iron'] >= fe and self.total_relics() >= rl and st_['cores'] >= co
                if need_ok:
                    self.pay('doubloons', d, 'upgrade')
                    self.pay('iron', fe, 'upgrade')
                    L = w['L']
                    sure = False
                    if self.hammers > 0 and K['UPG_SUCCESS'][L] + w['heat'] < 1:      # brief 286: a SURE HAMMER from the daily / pass
                        self.hammers -= 1
                        self.inc['hammers_used']['reward'] += 1
                        sure = True
                    elif self.p['policy'] != 'free' and K['UPG_SUCCESS'][L] < 1 and st_['gems'] >= K['SURE_HAMMER'][L] + 200:
                        self.pay_gems(K['SURE_HAMMER'][L], 'sure_hammer')
                        sure = True
                    if sure or self.R.random() < min(1, K['UPG_SUCCESS'][L] + w['heat']):
                        w['L'] += 1
                        w['heat'] = 0
                        self.take_relics(rl, 'upgrade')
                        self.spd['relics']['upgrade'] += rl
                        if co:
                            self.pay('cores', co, 'upgrade')
                    else:
                        w['heat'] += K['HEAT']
                        self.inc['fails']['upgrade'] += 1
                    did = True
                else:
                    self.shipwright(d, fe, rl)
            # enchant
            if w['ench'] < 3:
                boss = w['ench_boss'] or max(self.mat, key=lambda s: self.mat[s], default=None)
                if boss is not None:
                    m, rl, co, d = K['ENCHANT'][w['ench']]
                    if self.mat[boss] >= m and self.relic[boss] >= rl and st_['cores'] >= co and st_['doubloons'] >= d + self.reserve(awaken=False):
                        self.mat[boss] -= m
                        self.spd['boss_mat']['enchant'] += m
                        self.relic[boss] -= rl
                        self.spd['relics']['enchant'] += rl
                        self.pay('cores', co, 'enchant')
                        self.pay('doubloons', d, 'enchant')
                        w['ench'] += 1
                        w['ench_boss'] = boss
                        did = True
            # awaken
            if w['L'] == 10 and w['r'] >= 4 and w['aw'] < 5:
                i, mlt = w['aw'], K['AWAKEN_RARITY_MULT'][w['r']]
                if st_['doubloons'] >= K['AWAKEN_DOUB'][i] * mlt and st_['cores'] >= K['AWAKEN_CORES'][i] and st_['goods_rare'] >= K['AWAKEN_RARE_GOODS'][i]:
                    self.pay('doubloons', K['AWAKEN_DOUB'][i] * mlt, 'awaken')
                    self.pay('cores', K['AWAKEN_CORES'][i], 'awaken')
                    self.pay('goods_rare', K['AWAKEN_RARE_GOODS'][i], 'awaken')
                    w['aw'] += 1
                    did = True
            # crew levels with what the upgrade cannot use
            res = self.reserve()
            slots = 3 if self.sea >= K['CREW_SLOT3_SEA'] else 2
            onboard = sorted(self.crew, key=lambda c: -self.crew_val(c))[:slots]     # only the mates on deck get levels
            lv = sorted([c for c in onboard if c[1] < K['CREW_LEVEL_MAX']], key=lambda c: c[1])
            if lv and st_['doubloons'] - res >= K['CREW_LEVEL_COST'] * lv[0][1]:
                self.pay('doubloons', K['CREW_LEVEL_COST'] * lv[0][1], 'crew_levels')
                lv[0][1] += 1
                did = True
            # rods
            n = self.rod + 1
            if n <= K['ROD_LEVELS'] and st_['goods_common'] >= K['ROD_COMMON'] * n and st_['goods_rare'] >= K['ROD_RARE'] * n and st_['doubloons'] - res >= K['ROD_DOUB'] * n * n:
                self.pay('doubloons', K['ROD_DOUB'] * n * n, 'rods')
                self.pay('goods_common', K['ROD_COMMON'] * n, 'rods')
                self.pay('goods_rare', K['ROD_RARE'] * n, 'rods')
                self.rod = n
                did = True
            if not did:
                break

    def reserve(self, awaken=True):
        """doubloons kept back when the next upgrade (or awaken star) only waits for doubloons"""
        w = self.w
        if w['L'] >= 10:
            if awaken and w['r'] >= 4 and w['aw'] < 5:
                return K['AWAKEN_DOUB'][w['aw']] * K['AWAKEN_RARITY_MULT'][w['r']]
            return 0
        d, fe, rl, co = self.upg_cost()
        if self.stock['iron'] >= fe and self.total_relics() >= rl and self.stock['cores'] >= co:
            return d
        return 0

    def shipwright(self, d, fe, rl):
        st_ = self.stock
        # iron short: old boss material -> iron
        keep = self.w['ench_boss']
        while st_['iron'] < fe:
            src = [s for s in self.mat if s != keep and self.mat[s] >= K['SHIP_MAT_PER_IRON']]
            if not src or st_['doubloons'] < K['SHIP_FEE']:
                break
            s = max(src, key=lambda s: self.mat[s])
            self.mat[s] -= K['SHIP_MAT_PER_IRON']
            self.spd['boss_mat']['shipwright'] += K['SHIP_MAT_PER_IRON']
            self.pay('doubloons', K['SHIP_FEE'], 'shipwright')
            self.add('iron', 1, 'shipwright')
        # relic short: spare iron -> relic
        while self.total_relics() < rl and st_['iron'] >= fe + K['SHIP_IRON_PER_RELIC'] and st_['doubloons'] >= K['SHIP_FEE']:
            self.pay('iron', K['SHIP_IRON_PER_RELIC'], 'shipwright')
            self.pay('doubloons', K['SHIP_FEE'], 'shipwright')
            self.relic[self.sea] += 1
            self.inc['relics']['shipwright'] += 1

    def blocker(self):
        w = self.w
        if w['L'] >= 10:
            if w['r'] >= 4 and w['aw'] < 5:
                i, mlt = w['aw'], K['AWAKEN_RARITY_MULT'][w['r']]
                for res, need in (('doubloons', K['AWAKEN_DOUB'][i] * mlt), ('cores', K['AWAKEN_CORES'][i]), ('goods_rare', K['AWAKEN_RARE_GOODS'][i])):
                    if self.stock[res] < need:
                        return 'awaken:' + res
                return 'none'
            return 'maxed'
        d, fe, rl, co = self.upg_cost()
        if self.stock['iron'] < fe:
            return 'iron'
        if self.total_relics() < rl:
            return 'relics'
        if self.stock['cores'] < co:
            return 'cores'
        if self.stock['doubloons'] < d:
            return 'doubloons'
        return 'none'

    # ---------------- gems
    def spend_gems(self):
        pol, st_, w = self.p['policy'], self.stock, self.w
        buf = 0 if pol == 'free' else 300
        guard = 0
        while guard < 400:
            guard += 1
            target = 5 if pol == 'free' else 6
            min_r = 5 if pol == 'free' else 4      # free rerolls only a MYTHICAL+, payers a LEGENDARY+
            if self.grade_tix > 0 and w['r'] >= 4 and w['g'] < target:     # brief 286: free GRADE REROLL tickets go on a LEGENDARY+ main
                self.reroll(ticket=True)
                continue
            if self.crew_tix >= 10:                                          # brief 286: 10 CREW REROLL tickets = a free 10-pull
                self.crew_roll10(ticket=True)
                continue
            if w['r'] >= min_r and w['g'] < target and st_['gems'] >= K['REROLL_GEMS'] + buf:
                self.reroll()
                continue
            if st_['gems'] >= K['CREW_ROLL10'] + buf and (pol != 'free' or w['g'] >= 5 or w['r'] < 5):
                self.crew_roll10()
                continue
            if pol == 'whale' and st_['gems'] >= 1500 + buf:
                self.pay_gems(1500, 'kraken_key')
                self.consider(rarity_roll(self.R, 5), grade_roll(self.R), 'key')
                continue
            break

    def reroll(self, ticket=False):
        R, w = self.R, self.w
        self.wk['rolls'] = self.wk.get('rolls', 0) + 1
        lock = False
        if w['g'] >= 5 and self.p['policy'] != 'free':
            if self.locks > 0:
                self.locks -= 1
                lock = True
            elif self.stock['scrap'] >= K['LOCK_SCRAP']:
                self.pay('scrap', K['LOCK_SCRAP'], 'lock_craft')
                lock = True
            elif self.stock['gems'] >= K['REROLL_GEMS'] + K['LOCK_GEMS']:
                self.pay_gems(K['LOCK_GEMS'], 'lock')
                self.gems_in_current_grade += K['LOCK_GEMS']
                lock = True
        if ticket:
            self.grade_tix -= 1
            self.inc['tickets_used']['grade'] += 1
        else:
            self.pay_gems(K['REROLL_GEMS'], 'reroll')
            self.gems_in_current_grade += K['REROLL_GEMS']
        self.add('scrap', K['SCRAP_PER_REROLL'], 'reroll')
        if self.no_s + 1 >= K['TIDE_MARKS_S']:
            g = 6
        elif self.marks + 1 >= K['TIDE_MARKS_A']:
            g = 5 if R.random() < 0.75 else 6
        else:
            g = grade_roll(R)
        self.no_s = 0 if g == 6 else self.no_s + 1
        self.marks = 0 if g >= 5 else self.marks + 1
        if lock and g < w['g']:
            return
        w['g'] = g

    def crew_roll10(self, ticket=False):
        self.wk['rolls'] = self.wk.get('rolls', 0) + 10
        if ticket:
            self.crew_tix -= 10
            self.inc['tickets_used']['crew'] += 10
        else:
            self.pay_gems(K['CREW_ROLL10'], 'crew_roll')
        got = []
        for i in range(10):
            self.crew_pity += 1
            if self.crew_pity >= K['CREW_PITY']:
                r = 2 if self.R.random() < 0.9 else 3
            else:
                x, r = self.R.random(), 0
                for j, p in enumerate(K['CREW_ODDS']):
                    x -= p
                    if x < 0:
                        r = j
                        break
            if i == 9 and max(got) < 1:
                r = max(r, 1)
            if r >= 2:
                self.crew_pity = 0
            got.append(r)
        for r in got:
            kind = (r, self.R.randrange(6))  # 6 mates per rarity, GUESS
            self.crew_owned[kind] += 1
            if self.crew_owned[kind] == 1:
                self.crew.append([r, 1, 0])
                self.add('crew_mates', 1, 'crew_roll')
            else:
                c = [c for c in self.crew if c[0] == r]
                if c and c[0][2] < 5:
                    c[0][2] += 1
                else:
                    self.add('crew_dupes_wasted', 1, 'crew_roll')

    # ---------------- a day
    def buy(self, what, day):
        self.robux += ROBUX[what]
        if what in PACK_GEMS:
            self.add_gems(PACK_GEMS[what], 'pack', bought=True)
            if what == 'STARTER':
                self.locks += 1
        elif what == 'VIP':
            self.vip = True
        elif what == 'DOUBLE':
            self.double = True
        elif what == 'CLUB':
            self.club = True
        elif what == 'PASS':
            if K['REWARDS'] == '286':
                self.premium_season = (day - 1) // RW()['pass']['season_days']
                for t in range(1, self.tier() + 1):
                    self.pass_claim(t)
            else:
                self.pass_until = day + K['SEASON_DAYS']

    def day(self, d):
        p, R = self.p, self.R
        for b in p['buys']:
            if b[0] == 'weekly':
                if d >= b[1] and (d - b[1]) % 7 == 0:
                    self.buy(b[2], d)
            elif b[0] == d:
                self.buy(b[1], d)
        self.cur_day = d
        if K['REWARDS'] == '286':
            self.new_day_286(d)
        elif p['policy'] != 'free' and self.pass_until and d >= self.pass_until:   # renew the pass
            self.buy('PASS', d)
        if self.club and d > 1 and (d - 1) % 30 == 0:
            self.robux += ROBUX['CLUB']
        play = R.random() >= p['skip'] or (p.get('day1') and d == 1)
        if not play:
            self.log[d] = self.snapshot(0)
            return
        weekend = 1.4 if d % 7 in (6, 0) else 1.0
        act = max(0.1, p['active_h'] * weekend * math.exp(R.gauss(0, 0.45) - 0.1))
        dmul = 2 if self.double else 1
        # AFK claim (overnight)
        if R.random() < p['afk_claim'] and d > 1:
            cap = K['AFK_CAP_VIP_H'] if self.vip else K['AFK_CAP_H']
            ph = K['AFK_RATE'] * cap
            if K['AFK_PER_SESSION'] and p.get('sessions', 1) > 1:        # brief 292: each session claims; gaps share the day
                ns = p['sessions']
                ph = K['AFK_RATE'] * ns * min(cap, (24 - act) / ns)
            self.add('doubloons', ph * (K['DOUB_BASE'] + K['DOUB_PER_SEA'] * self.sea) * (dmul if K['DOUBLE_ON_AFK'] else 1), 'afk')
            self.chests(int(ph * K['CHESTS_PER_HOUR'] + R.random()), False, 'afk')
        # free gems
        if K['REWARDS'] == '286':
            self.daily_claim_286(d)
        else:
            g = K['DAILY_GEMS'] + K['QUEST_GEMS'] * min(K['QUESTS'], int(act / 0.25))
            self.add_gems(g, 'daily+quests')
            self.add_gems(K['PASS_FREE_GEMS_SEASON'] / K['SEASON_DAYS'], 'pass_free')
        if p['guild']:
            self.add_gems(K['GUILD_GEMS_MONTH'] / 30, 'guild')
        if self.vip:
            self.add_gems(K['VIP_GEMS_PER_DAY'], 'vip', bought=True)
        if self.club:
            self.add_gems(K['CLUB_GEMS_PER_DAY'], 'club', bought=True)
        if self.pass_until and d < self.pass_until and K['REWARDS'] != '286':
            self.add_gems(K['PASS_PREMIUM_GEMS_SEASON'] / K['SEASON_DAYS'], 'pass_premium', bought=True)
            if R.random() < K['PASS_PREMIUM_RUBY_KEYS'] / K['SEASON_DAYS']:
                self.consider(rarity_roll(R, RUBY), grade_roll(R), 'key')
        self.streak = getattr(self, 'streak', 0) + 1
        if K['DAY7_RUBY_KEY'] and K['REWARDS'] != '286' and self.streak % 7 == 0:
            self.consider(rarity_roll(R, RUBY), grade_roll(R), 'key')
        if act >= 0.25:
            self.add('cores', K['CORE_HUNTS_PER_DAY'], 'giant_hunts')
        # active ticks
        t, dt = 0.0, 0.25
        self.fight_h_today = 0.0
        while t < act - 1e-9:
            h = min(dt, act - t)
            t += h
            tick0 = self.play_min
            if R.random() < p['fish'] and not (K['CLIMB'] == 'hook' and not self.boss_done and d == 1):   # hook: day 1 fights until the first boss
                self.add('doubloons', h * K['FISH_DOUB_PER_H'] * dmul, 'fishing')
                self.add('goods_common', h * K['FISH_COMMON_PER_H'], 'fishing')
                self.add('goods_rare', h * K['FISH_RARE_PER_H'], 'fishing')
                self.wk['fish_h'] += h
            else:
                self.fight_h_today += h
                can_push = self.power() >= self.sea_req(self.sea + 1)
                farming = not can_push and self.w['ench_boss'] is not None and self.w['ench_boss'] < self.sea
                self.add('doubloons', h * (K['DOUB_BASE'] + K['DOUB_PER_SEA'] * self.sea) * dmul, 'fights')
                self.chests(int(h * K['CHESTS_PER_HOUR'] + R.random()), farming, 'fights', self.play_min, h * 60)
                if can_push:
                    self.sea_h += h
                    if self.sea_h >= K['SEA_MIN_H']:
                        self.sea += 1
                        self.sea_h = 0
            self.play_min = tick0 + h * 60
            self.forge()
            self.spend_gems()
        if K['REWARDS'] == '286':
            self.quests_286(d, act)
        self.forge()
        self.blocks[self.blocker()] += 1
        self.log[d] = self.snapshot(act)

    # ---------------- brief 286: the daily road, the pass, the quests (tables in rewards-286.json)
    def give(self, items, src):
        for it in items:
            k = it['kind']
            if k == 'hoard':
                self.give(RW()['daily']['hoards'][it['chest']]['items'], src)
                continue
            n = it.get('n', 1)
            if k == 'gems':
                self.add_gems(n, src, bought=(src == 'pass_premium'))
            elif k == 'gain_hours':
                dm = it['h'] * K['AFK_RATE'] * (K['DOUB_BASE'] + K['DOUB_PER_SEA'] * self.sea)
                self.add('doubloons', dm, src)
                self.reward_doub += dm
            elif k == 'luck':
                self.luckq.append([float(it['x']), float(it['min'])])
                self.inc['luck_min_got'][src] += it['min']
            elif k == 'grade_reroll':
                self.grade_tix += n
            elif k == 'fruit_reroll':
                self.fruit_tix += n
            elif k == 'crew_reroll':
                self.crew_tix += n
            elif k == 'lock':
                self.locks += n
            elif k == 'sure_hammer':
                self.hammers += n
            elif k == 'black_pearl':
                self.black_pearls += n
            self.inc['reward_' + k][src] += n if k not in ('gain_hours', 'luck') else 1

    def tier(self):
        return min(RW()['pass']['tiers_n'], int(self.xp // RW()['pass']['xp_per_tier']) + 1)

    def pass_claim(self, t):
        T = RW()['pass']['tiers'][str(t)]
        if t not in self.p_claimed_f:
            self.p_claimed_f.add(t)
            self.give(T['free']['items'], 'pass_free')
        if self.premium_season == self.p_season and t not in self.p_claimed_p:
            self.p_claimed_p.add(t)
            self.give(T['premium']['items'], 'pass_premium')

    def add_xp(self, n, d):
        before = self.tier()
        self.xp += n
        for t in range(before + 1, self.tier() + 1):
            self.tier_day.setdefault((self.p_season, t), d)
            self.pass_claim(t)

    def new_day_286(self, d):
        P = RW()['pass']
        season = (d - 1) // P['season_days']
        if season != self.p_season:
            self.p_season, self.xp = season, 0
            self.p_claimed_f, self.p_claimed_p = set(), set()
            if self.p['policy'] != 'free' and self.premium_season is not None:
                self.buy('PASS', d)                       # a payer renews every season
        if self.p_season == season and 1 not in self.p_claimed_f:
            self.tier_day.setdefault((season, 1), d)
            self.pass_claim(1)
        n = (d - 1) // 7
        if n != self.wk['n']:
            self.wk = dict(n=n, claims=0, chests=0, fish_h=0.0, sea0=self.sea, playdays=0, rolls=0, done=set())

    def daily_claim_286(self, d):
        D = RW()['daily']
        for m in range(self.d_last + 1, d) if self.d_last else ():
            mw = (m - 1) // 7                             # a missed day: the week's one save, else back to DAY 1
            if self.d_save_week != mw:
                self.d_save_week = mw
            elif self.d_pos:
                self.d_pos = 0
                self.d_resets += 1
        self.d_pos = self.d_pos % 7 + 1
        self.d_total += 1
        self.d_last = d
        wi = 0 if self.d_total <= 7 else 1 if self.d_total <= 14 else 2
        cell = D['week'][str(self.d_pos)]
        self.give(cell['items'], 'daily')
        self.add_gems(cell['gems'][wi], 'daily')
        if wi == 2 and cell.get('extra_from_week3'):
            self.give(cell['extra_from_week3'], 'daily')
        c = (self.d_total - 1) % 30 + 1
        if str(c) in D['month']:
            self.give(D['month'][str(c)]['items'], 'daily')
        self.wk['claims'] += 1
        self.wk['playdays'] += 1

    def quests_286(self, d, act):
        Q = RW()['pass']['quests']
        done = [True, self.fight_h_today >= 0.5, act >= 0.25]          # haul / 18 boss chests (~30 min of fighting) / ~15 min of play
        for q, ok in zip(Q['daily'], done):
            if ok:
                self.add_gems(q.get('gems', 0), 'quests')
                self.add_xp(q['xp'], d)
        wk = self.wk
        if wk['rolls'] < 3 and wk['playdays'] >= 3:                    # USE 3 ROLLS: free fruit tickets first, then fruit rolls with gems
            use = min(self.fruit_tix, 3 - wk['rolls'])
            self.fruit_tix -= use
            wk['rolls'] += use
            while wk['rolls'] < 3 and self.stock['gems'] >= 75:
                self.pay_gems(75, 'fruit_roll')
                wk['rolls'] += 1
        ok = {'haul5': wk['claims'] >= 5, 'chests150': wk['chests'] >= 150, 'newsea': self.sea > wk['sea0'],
              'fish50': wk['fish_h'] * K['FISH_PER_H'] >= 50, 'roll3': wk['rolls'] >= 3}
        for q in Q['weekly']:
            if ok.get(q['id']) and q['id'] not in wk['done']:
                wk['done'].add(q['id'])
                self.add_xp(q['xp'], d)

    def snapshot(self, act):
        w = self.w
        inc_h = K['DOUB_BASE'] + K['DOUB_PER_SEA'] * self.sea
        return dict(act=act, sea=self.sea, power=self.power(), r=w['r'], g=w['g'], L=w['L'], ench=w['ench'], aw=w['aw'],
                    doub=self.stock['doubloons'], hours_saved=self.stock['doubloons'] / inc_h, gems=self.stock['gems'],
                    iron=self.stock['iron'], scrap=self.stock['scrap'], relics=self.total_relics(), cores=self.stock['cores'],
                    mat=sum(self.mat.values()), gc=self.stock['goods_common'], gr=self.stock['goods_rare'],
                    crew=len(self.crew), robux=self.robux, swaps=self.swaps, rod=self.rod,
                    bestcrew=max(c[0] for c in self.crew), crewlv=sum(c[1] for c in sorted(self.crew, key=lambda c: -c[1])[:2]) / 2)


def run(name, prof, players, days, seed):
    out = []
    for i in range(players):
        pl = Player(prof, random.Random(seed * 1000 + i))
        for d in range(1, days + 1):
            pl.day(d)
        out.append(pl)
    return out


def med(xs):
    return st.median(xs) if xs else 0


def fmt(x):
    if abs(x) >= 1e6:
        return '%.1fM' % (x / 1e6)
    if abs(x) >= 1e4:
        return '%.0fk' % (x / 1e3)
    return '%.0f' % x if abs(x) >= 10 else '%.1f' % x


def report(name, pls, days):
    print('\n' + '=' * 100)
    print('%s  (%d players, %d days, median player shown)' % (name, len(pls), days))
    cols = ['day', 'sea', 'weapon', 'power', 'doub', 'h_saved', 'gems', 'iron', 'scrap', 'relic', 'cores', 'bossmat', 'goodsC', 'goodsR', 'crew', 'crewLv', 'rod', 'robux']
    print(' '.join('%8s' % c for c in cols))
    for d in [x for x in (1, 3, 7, 14, 30, 60, 90) if x <= days]:
        s = [p.log[d] for p in pls]
        r = int(med([x['r'] for x in s])); g = int(med([x['g'] for x in s])); L = int(med([x['L'] for x in s]))
        e = int(med([x['ench'] for x in s])); a = int(med([x['aw'] for x in s]))
        wpn = '%s-%s+%d%s%s' % (RAR[r], GRADES[g], L, ('e%d' % e) if e else '', ('a%d' % a) if a else '')
        row = [d, med([x['sea'] for x in s]), wpn] + [med([x[k] for x in s]) for k in ('power', 'doub', 'hours_saved', 'gems', 'iron', 'scrap', 'relics', 'cores', 'mat', 'gc', 'gr', 'crew', 'crewlv', 'rod', 'robux')]
        print(' '.join('%8s' % (v if isinstance(v, str) else fmt(v)) for v in row))
    # flows over the whole run, median per player per day
    print('  flows, median per player per DAY over the run (income by source | spending by sink):')
    for res in ('doubloons', 'gems', 'iron', 'scrap', 'relics', 'boss_mat', 'cores', 'goods_common', 'goods_rare'):
        srcs = sorted({k for p in pls for k in p.inc[res]})
        snks = sorted({k for p in pls for k in p.spd[res]})
        i = ', '.join('%s %s' % (k, fmt(med([p.inc[res][k] for p in pls]) / days)) for k in srcs)
        o = ', '.join('%s %s' % (k, fmt(med([p.spd[res][k] for p in pls]) / days)) for k in snks)
        print('   %-13s IN: %s\n   %-13s OUT: %s' % (res, i, '', o or '-'))
    tot = sum(sum(p.blocks.values()) for p in pls)
    bl = defaultdict(int)
    for p in pls:
        for k, v in p.blocks.items():
            bl[k] += v
    print('  what blocked the next forge step at day end (share of play days): ' +
          ', '.join('%s %.0f%%' % (k, 100 * v / tot) for k, v in sorted(bl.items(), key=lambda kv: -kv[1])))
    print('  weapon swaps (median) %s; upgrade fails %s; gems spent on grades later thrown away %s; boss material lost with enchants %s' % (
        fmt(med([p.swaps for p in pls])), fmt(med([p.inc['fails']['upgrade'] for p in pls])),
        fmt(med([p.gems_on_lost_grades for p in pls])), fmt(med([p.mats_on_lost_enchants for p in pls]))))
    if K['REWARDS'] == '286':
        tot_d = [sum(p.inc['doubloons'].values()) for p in pls]
        print('  286 rewards, median per player over the run: gems daily %s, quests %s, pass free %s, pass premium %s; doubloons from rewards %.0f%% of all doubloons; '
              'luck minutes got %s, run %s; tickets used grade %s crew %s; sure hammers used %s; black pearls %s; week resets %s' % (
                  fmt(med([p.inc['gems']['daily'] for p in pls])), fmt(med([p.inc['gems']['quests'] for p in pls])),
                  fmt(med([p.inc['gems']['pass_free'] for p in pls])), fmt(med([p.inc['gems']['pass_premium'] for p in pls])),
                  100 * med([p.reward_doub / max(1, t) for p, t in zip(pls, tot_d)]),
                  fmt(med([sum(p.inc['luck_min_got'].values()) for p in pls])), fmt(med([p.luck_used for p in pls])),
                  fmt(med([p.inc['tickets_used']['grade'] for p in pls])), fmt(med([p.inc['tickets_used']['crew'] for p in pls])),
                  fmt(med([p.inc['hammers_used']['reward'] for p in pls])), fmt(med([p.black_pearls for p in pls])), fmt(med([p.d_resets for p in pls]))))
    print('  gems: earned %s, bought %s; chests %s; crew mates rolled %s; dupes wasted %s' % (
        fmt(med([p.gems_earned for p in pls])), fmt(med([p.gems_bought for p in pls])), fmt(med([p.stock['chests'] for p in pls])),
        fmt(med([p.inc['crew_mates']['crew_roll'] for p in pls])), fmt(med([p.stock['crew_dupes_wasted'] for p in pls]))))


def item_value(it):
    """(minutes, gems-equivalent of the gem-priced part, Robux of looks) of one reward item"""
    k, n = it['kind'], it.get('n', 1)
    if k == 'hoard':
        out = [0, 0, 0]
        for sub in RW()['daily']['hoards'][it['chest']]['items']:
            out = [a + b for a, b in zip(out, item_value(sub))]
        return tuple(out)
    if k == 'gems':
        return n * K['VAL_MIN_PER_GEM'], n, 0
    if k == 'luck':
        lm = (it['x'] - 1) * it['min']
        return lm, lm / K['VAL_MIN_PER_GEM'], 0
    if k in K['GEM_PRICE']:
        g = K['GEM_PRICE'][k] * n
        return g * K['VAL_MIN_PER_GEM'], g, 0
    if k == 'gain_hours':
        return it['h'] * K['VAL_AFK_RATE'] * 60, 0, 0
    if k == 'black_pearl':
        return n * K['VAL_PEARL_MIN'], 0, 0
    if k == 'look':
        return 0, 0, K['LOOK_ROBUX'].get(it['slot'], 0)
    return 0, 0, 0


def cell_value(items):
    out = [0, 0, 0]
    for it in items:
        out = [a + b for a, b in zip(out, item_value(it))]
    return out


def show(items):
    out = []
    for it in items:
        k = it['kind']
        if k == 'hoard':
            out.append('%s CHEST' % it['chest'])
        elif k == 'gems':
            out.append('%d GEMS' % it['n'])
        elif k == 'gain_hours':
            out.append('%g H GAIN' % it['h'])
        elif k == 'luck':
            out.append('LUCK x%g %d MIN' % (it['x'], it['min']))
        elif k in ('look', 'skill', 'server'):
            out.append(it['name'])
        else:
            out.append('%d %s' % (it.get('n', 1), k.replace('_', ' ').upper()))
    return ' + '.join(out)


def values():
    """brief 286: every daily and pass reward in minutes of normal play, and the premium value check"""
    D, P = RW()['daily'], RW()['pass']
    r = climb_rates()
    cpm = K['CHESTS_PER_HOUR'] / 60
    print('VALUES (minutes of normal play). Climb %s: per fight chest LEG+ 1 in %.0f, MYTH+ 1 in %.0f, CALAM 1 in %.0f; %.1f chests a minute.' % (
        K['CLIMB'], 1 / r[4], 1 / r[5], 1 / r[6], cpm))
    print('Rules: 1 gem = %.1f min; LUCK xN for M min = (N-1) x M min; 1 hour of your gain = %.0f min; black pearl = %d min; looks in Robux.' % (
        K['VAL_MIN_PER_GEM'], K['VAL_AFK_RATE'] * 60, K['VAL_PEARL_MIN']))
    print('\nHOARDS'); [print('  %-10s %5.0f min  %s' % (c, cell_value(h['items'])[0], show(h['items']))) for c, h in D['hoards'].items()]
    print('\nLUCK in the fight at this climb (chance of at least one, during the potion vs the same minutes without it):')
    seen = set()
    for it in [x for c in D['week'].values() for x in c['items']] + [x for h in D['hoards'].values() for x in h['items']] + \
            [x for t in P['tiers'].values() for tr in ('free', 'premium') for x in t[tr]['items']]:
        if it['kind'] == 'luck' and (it['x'], it['min']) not in seen:
            seen.add((it['x'], it['min']))
            n = it['min'] * cpm
            L = min(it['x'], K['MAX_LUCK'])
            f = lambda q: 1 - (1 - min(1.0, q)) ** n          # brief 292: clamp, a high luck on a common rung is certain, not over 100%
            print('  LUCK x%-3g %3d min (%4.0f chests): LEG+ %5.1f%% (was %4.1f%%)  MYTH+ %5.2f%% (was %4.2f%%)  CALAM %5.2f%% (was %4.2f%%)' % (
                it['x'], it['min'], n, 100 * f(L * r[4]), 100 * f(r[4]), 100 * f(L * r[5]), 100 * f(r[5]), 100 * f(L * r[6]), 100 * f(r[6])))
    for wi, wn in ((0, 'WEEK 1'), (2, 'WEEK 3 AND LATER')):
        print('\nDAILY, %s' % wn)
        tot = 0
        for dname, c in D['week'].items():
            items = c['items'] + [{'kind': 'gems', 'n': c['gems'][wi]}] + (c.get('extra_from_week3', []) if wi == 2 else [])
            v = cell_value(items)[0]
            tot += v
            print('  DAY %s %-14s %5.0f min  %s' % (dname, c['prize'], v, show(items)))
        print('  week total %.0f min (%.1f h)' % (tot, tot / 60))
    for dname, c in D['month'].items():
        print('  MONTH DAY %s %-14s +%4.0f min  %s' % (dname, c['prize'], cell_value(c['items'])[0], show(c['items'])))
    tf = [0, 0, 0]
    tp = [0, 0, 0]
    print('\nPASS (tier: FREE | PREMIUM, minutes; gem-equivalent of the premium power; looks in Robux)')
    for t in range(1, P['tiers_n'] + 1):
        T = P['tiers'][str(t)]
        vf, vp = cell_value(T['free']['items']), cell_value(T['premium']['items'])
        tf = [a + b for a, b in zip(tf, vf)]
        tp = [a + b for a, b in zip(tp, vp)]
        print('  %2d  %-32s %4.0f | %-44s %4.0f min %5.0f gems %4.0f R' % (t, show(T['free']['items'])[:32], vf[0], show(T['premium']['items'])[:44], vp[0], vp[1], vp[2]))
    price_g = P['price_robux'] / K['PACK_ROBUX_PER_GEM']
    print('  FREE total %.0f min (%.1f h); gem-priced part %.0f gems' % (tf[0], tf[0] / 60, tf[1]))
    print('  PREMIUM total %.0f min (%.1f h); gem-priced part (gems, rerolls, luck) %.0f gems; looks %.0f Robux' % (tp[0], tp[0] / 60, tp[1], tp[2]))
    print('  PRICE %d Robux = %.0f gems at the SACK rate = %.0f min.  POWER x%.1f the price (gems)  |  x%.1f in minutes  |  looks alone x%.1f  |  power + looks x%.1f' % (
        P['price_robux'], price_g, price_g * K['VAL_MIN_PER_GEM'], tp[1] / price_g, tp[0] / (price_g * K['VAL_MIN_PER_GEM']), tp[2] / P['price_robux'],
        (tp[1] * K['PACK_ROBUX_PER_GEM'] + tp[2]) / P['price_robux']))


def first_day(pls, cond, days):
    v = []
    for p in pls:
        for d in range(1, days + 1):
            if cond(p.log[d]):
                v.append(d)
                break
        else:
            v.append(days + 1)
    return med(v)


def milestones(allres, days):
    print('\n' + '=' * 100)
    print('MILESTONES: median first day (%d+ = not reached)' % (days + 1))
    tests = [('LEGENDARY main', lambda s: s['r'] >= 4), ('MYTHICAL main', lambda s: s['r'] >= 5),
             ('CALAMITY main', lambda s: s['r'] >= 6), ('main at +5', lambda s: s['L'] >= 5),
             ('main at +10', lambda s: s['L'] >= 10), ('grade A+', lambda s: s['g'] >= 5), ('grade S', lambda s: s['g'] >= 6),
             ('enchant I', lambda s: s['ench'] >= 1), ('enchant III', lambda s: s['ench'] >= 3), ('awaken 1', lambda s: s['aw'] >= 1),
             ('sea 15', lambda s: s['sea'] >= 15), ('sea 25', lambda s: s['sea'] >= 25), ('LEG crew', lambda s: s['bestcrew'] >= 2)]
    print('%-16s' % '' + ''.join('%14s' % n[:13] for n in allres))
    for label, f in tests:
        print('%-16s' % label + ''.join('%14s' % fmt(first_day(pls, f, days)) for pls in allres.values()))
    for k, label in ((4, 'first LEG drop'), (5, 'first MYTH drop'), (6, 'first CALAM drop')):     # brief 286: any drop, from any source
        print('%-16s' % label + ''.join('%14s' % fmt(med([p.first.get(k, days + 1) for p in pls])) for pls in allres.values()))
    if K['REWARDS'] == '286':
        for t in (10, 20, 30):
            print('%-16s' % ('pass tier %d' % t) + ''.join('%14s' % fmt(med([p.tier_day.get((0, t), 99) for p in pls])) for pls in allres.values()))
        print('(pass tier: median day of season 1 the tier is reached; 99 = not in that season, season = %d days)' % RW()['pass']['season_days'])
    r = climb_rates()
    print('climb %s: per fight chest LEGENDARY+ 1 in %.0f, MYTHICAL+ 1 in %.0f, CALAMITY 1 in %.0f' % (K['CLIMB'], 1 / r[4], 1 / r[5], 1 / r[6]))


def pct(xs, q):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(q * len(xs)))]


def pace(allres, days):
    """brief 292: first RARE..CALAMITY in MINUTES OF PLAY and in DAYS, median (25th-75th), and the share reached by day 1, 7, 30"""
    print('\n' + '=' * 100)
    print('PACE (brief 292), climb %s, AFK_PER_SESSION %d. Minutes of active play when the rarity FIRST drops (any source; an AFK haul counts '
          'at the claim). median [25th-75th]; "-" = not reached by half the players in %d days.' % (K['CLIMB'], K['AFK_PER_SESSION'], days))
    for name, pls in allres.items():
        print('  %s (%d players): play min a day (median) %.0f' % (name, len(pls), med([sum(p.log[d]['act'] for d in range(1, days + 1)) * 60 / days for p in pls])))
        for k in range(2, 7):
            got = [p.first_min[k] for p in pls if k in p.first_min]
            share = len(got) / len(pls)
            mins = [m for m, _ in got] + [1e9] * (len(pls) - len(got))
            dys = [d for _, d in got] + [days + 1] * (len(pls) - len(got))
            by = [sum(1 for _, dd in got if dd <= x) / len(pls) for x in (1, 7, 30)]
            f = lambda v: '-' if v >= 1e9 else ('%.0f' % v if v >= 10 else '%.1f' % v)
            fd = lambda v: '-' if v > days else '%.0f' % v
            print('    %-10s min %6s [%6s-%6s]  = %5s h | day %4s [%4s-%4s] | reached by day 1 / 7 / 30: %3.0f%% %3.0f%% %3.0f%% (ever %3.0f%%)' % (
                RAR[k], f(med(mins)), f(pct(mins, .25)), f(pct(mins, .75)), ('%.1f' % (med(mins) / 60)) if med(mins) < 1e9 else '-',
                fd(med(dys)), fd(pct(dys, .25)), fd(pct(dys, .75)), 100 * by[0], 100 * by[1], 100 * by[2], 100 * share))
    r = climb_rates()
    print('climb %s: per fight chest RARE+ 1 in %.1f, EPIC+ 1 in %.1f, LEGENDARY+ 1 in %.1f, MYTHICAL+ 1 in %.0f, CALAMITY 1 in %.0f; %.1f chests a minute' % (
        K['CLIMB'], 1 / r[2], 1 / r[3], 1 / r[4], 1 / r[5], 1 / r[6], K['CHESTS_PER_HOUR'] / 60))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--days', type=int, default=90)
    ap.add_argument('--players', type=int, default=60)
    ap.add_argument('--seed', type=int, default=284)
    ap.add_argument('--only', default='')
    ap.add_argument('--knob', action='append', default=[])
    ap.add_argument('--profiles', default='v1', help="v1 = R6's five profiles; roblox = MEDIAN, ENGAGED, GRINDER (brief 292)")
    ap.add_argument('--values', action='store_true', help='print the value of every daily and pass reward in minutes (brief 286) and stop')
    a = ap.parse_args()
    for kv in a.knob:
        k, v = kv.split('=', 1)
        if isinstance(K.get(k), str):
            K[k] = v.strip()                           # a text knob: CLIMB=slow, REWARDS=286
        elif v.strip().startswith(("[", "{")):
            K[k] = eval(v)
        else:
            try:
                K[k] = float(v)
            except ValueError:
                K[k] = v.strip()                       # e.g. CLIMB=slow, REWARDS=286
    if a.values:
        values()
        return
    res = {}
    for name, prof in (PROFILES_ROBLOX if a.profiles == 'roblox' else PROFILES).items():
        if a.only and a.only not in name:
            continue
        res[name] = run(name, prof, a.players, a.days, a.seed)
        report(name, res[name], a.days)
    milestones(res, a.days)
    if a.profiles == 'roblox':
        pace(res, a.days)


if __name__ == '__main__':
    main()
