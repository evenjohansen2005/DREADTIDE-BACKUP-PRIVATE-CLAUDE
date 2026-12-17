# Turns the raw ElevenLabs takes (sfx/raw, sfx/alt) into the files the page plays (sfx/final/*.ogg).
#   python sfx_make.py            build every sound
# What it does to each sound: cut the silence before the hit (so a sound lands on its frame), fade the tail, level it,
# and for the sub-bass ones add harmonics, because a 40 Hz boom is silent on laptop speakers.
import subprocess, sys, os, wave, numpy as np

SR = 44100
SFX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sfx')

# name: sources as (file, gain in dB, start offset in s); warm = how much harmonics to add to the bass; loop; rms = level a bed to this instead of its peak
RECIPE = {
    'ui_tap': dict(src=[('raw/ui_tap', 0, 0)]),
    'roll_start': dict(src=[('raw/roll_start', 0, 0)], warm=0.3),
    'ring_lock': dict(src=[('raw/ring_lock', 0, 0)]),
    'hum': dict(src=[('raw/hum', 0, 0)], loop=True, rms=-24),
    'music': dict(src=[('v2/music', 0, 0)], music=True, rms=-20),                                  # the page's background music: ends softly by itself, then starts over
    'fanfare': dict(src=[('v2/fanfare', 0, 0)]),                                                  # the Secret's own music
    'reveal_low': dict(src=[('raw/reveal_low', 0, 0)], warm=0.2),
    'ding': dict(src=[('raw/ding', 0, 0)]),
    'reveal_rare': dict(src=[('raw/reveal_rare', 0, 0)]),
    'reveal_epic': dict(src=[('v2/epic_b1', 0, 0)], warm=0.2),                                     # second generation: asked for a mid-range thump, got one
    'reveal_legend': dict(src=[('alt/reveal_legend_2', 0, 0), ('alt/reveal_legend_4', -2, 0.02)], warm=0.2),   # the tight boom + the take that shimmers
    'reveal_mythic': dict(src=[('v2/mythic_b1', 0, 0)]),                                           # second generation: a braam with real mid-range, no processing needed
    'heartbeat': dict(src=[('raw/heartbeat', 0, 0)], warm=0.4),
    'cut': dict(src=[('raw/cut', 0, 0)], warm=0.2),
    'morph': dict(src=[('raw/morph', 0, 0)]),
    'ignite': dict(src=[('raw/ignite', 0, 0)], warm=0.3),
    'drum': dict(src=[('raw/drum', 0, 0)], warm=0.2),
    'hit': dict(src=[('alt/hit_1', -3, 0), ('v2/hit_b1', 0, 0)], warm=0.2),                          # the tight low boom of the first take under the crash of the second generation
    'glory': dict(src=[('raw/glory', 0, 0)]),
    'el_bomb': dict(src=[('alt/el_bomb_2', 0, 0.03), ('alt/el_bomb_1', -9, 0)], warm=0.4),          # take 2 is the boom, take 1 the fuse and crack
    'el_flower': dict(src=[('raw/el_flower', 0, 0)]),
    'el_ice': dict(src=[('raw/el_ice', 0, 0)]),
    'el_fire': dict(src=[('raw/el_fire', 0, 0)], warm=0.3),
    'el_dark': dict(src=[('raw/el_dark', 0, 0)], warm=0.2),
    'el_bolt': dict(src=[('raw/el_bolt', 0, 0)]),
    'stash': dict(src=[('raw/stash', 0, 0)]),
    'eat': dict(src=[('raw/eat', 0, 0)]),
    'power': dict(src=[('raw/power', 0, 0)]),
    'letgo': dict(src=[('raw/letgo', 0, 0)]),
    'unlock': dict(src=[('raw/unlock', 0, 0)]),
    'coins': dict(src=[('raw/coins', 0, 0)]),
    'luck_on': dict(src=[('raw/luck_on', 0, 0)]),
    'slam': dict(src=[('raw/slam', 0, 0)], warm=0.3),
    'horn': dict(src=[('raw/horn', 0, 0)]),
    'plop': dict(src=[('v3/plop', 0, 0)]),                                                        # fishing: the float lands
    'splash': dict(src=[('v3/splash', 0, 0)]),                                                    # fishing: the catch bursts out
    'reel': dict(src=[('v3/reel', 0, 0)]),
    'cast': dict(src=[('v3/cast', 0, 0)]),
}

def load(rel):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SFX, rel + '.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)

def env(x):
    m = x.mean(axis=1); win = int(SR * 0.005)
    return np.sqrt(np.convolve(m * m, np.ones(win) / win, mode='same') + 1e-12)

def band(x, lo, hi):                       # smooth zero-phase filter, done on the whole (short) file at once
    n = len(x); X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(n, 1 / SR); w = np.ones_like(f)
    if lo: w *= 1 / (1 + (lo / np.maximum(f, 1e-6)) ** 4)
    if hi: w *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * w[:, None], n=n, axis=0)

def trim(x):                                # start 3 ms before the sound, stop 80 ms after it has died away
    e = env(x); pe = e.max(); on = int(np.argmax(e > pe * 10 ** (-30 / 20))); above = np.nonzero(e > pe * 10 ** (-45 / 20))[0]
    a = max(0, on - int(SR * 0.003)); b = min(len(x), int(above[-1]) + int(SR * 0.08))
    return x[a:b].copy(), a / SR

def warm(x, amt, sub):                      # harmonics of the bass, so the boom is heard on small speakers too; sub < 1 turns the part below 70 Hz down to make room
    low = band(x, 0, 220); pk = np.abs(low).max() + 1e-9; u = low / pk
    sat = np.tanh(6.0 * (u + 0.25)) - np.tanh(1.5)
    h = band(sat, 130, 1600); h *= pk / (np.abs(h).max() + 1e-9)
    return x - (1 - sub) * band(x, 0, 70) + amt * h

def make(name):
    r = RECIPE[name]; parts = []; cut0 = 0
    for rel, db, off in r['src']:
        x = load(rel)
        if not r.get('loop') and not r.get('music'): x, c = trim(x); cut0 = cut0 or c
        parts.append((x * 10 ** (db / 20), int(off * SR)))
    n = max(len(x) + o for x, o in parts); y = np.zeros((n, 2))
    for x, o in parts: y[o:o + len(x)] += x
    if r.get('warm'): y = warm(y, r['warm'], r.get('sub', 1))
    if r.get('music'):                      # music: keep its own start and ending, only soften the edges, and level it as a bed
        e = env(y); last = int(np.nonzero(e > e.max() * 10 ** (-40 / 20))[0][-1]); y = y[:min(len(y), last + int(SR * 0.3))].copy()
        fi = int(SR * 0.25); fo = int(SR * 1.5); y[:fi] *= np.linspace(0, 1, fi)[:, None]; y[-fo:] *= (np.cos(np.linspace(0, np.pi, fo)) * 0.5 + 0.5)[:, None]
        y *= 10 ** (r['rms'] / 20) / (np.sqrt(np.mean(y * y)) + 1e-9)
    elif r.get('loop'):                     # cross-fade the end into the start: no click and no gap, whatever the mp3 left at its edges
        xf = int(SR * 0.25); t = np.linspace(0, 1, xf)[:, None]; body = y[xf:].copy()
        body[-xf:] = y[-xf:] * np.cos(t * np.pi / 2) + y[:xf] * np.sin(t * np.pi / 2); y = body
        y *= 10 ** (r['rms'] / 20) / (np.sqrt(np.mean(y * y)) + 1e-9)
    else:
        fi = int(SR * 0.002); fo = min(len(y), int(SR * 0.08))
        y[:fi] *= np.linspace(0, 1, fi)[:, None]; y[-fo:] *= (np.cos(np.linspace(0, np.pi, fo)) * 0.5 + 0.5)[:, None]
        y *= 10 ** (-3 / 20) / (np.abs(y).max() + 1e-9)
    y = np.clip(y, -1, 1)
    return y, cut0

def save(y, path, args):
    tmp = path + '.tmp.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp] + args + [path], check=True); os.remove(tmp)

if __name__ == '__main__':
    out = os.path.join(SFX, 'final'); os.makedirs(out, exist_ok=True); total = 0
    for name in RECIPE:
        y, c = make(name); p = os.path.join(out, name + '.webm'); save(y, p, ['-c:a', 'libvorbis', '-q:a', '3' if RECIPE[name].get('music') else '4']); total += os.path.getsize(p)   # WebM: the design canvas refuses .ogg and .mp3
        print('%-14s %5.2fs  cut %3d ms from the front  %4d KB' % (name, len(y) / SR, round(c * 1000), os.path.getsize(p) // 1024))
    print(len(RECIPE), 'sounds,', total // 1024, 'KB')
