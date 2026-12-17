# Builds what the demo plays from the chosen takes: game/assets/s_<name>.wav (short effects: no codec delay, every browser decodes it)
# and s_<name>.mp3 (music and the long ones). Each effect is cut to start on its first sound, faded out, and levelled so that its loudest
# 100 ms has the same A-weighted loudness as every other effect: nothing jumps out. How loud each one PLAYS is set in the engine (shell.html).
# take: why it was picked is in NOTES.md ("SOUND: THE CHOICES").
import numpy as np, os, subprocess, wave, json, sys
from measure import load, SR, here
OUT = os.path.join(here, '..', '..', 'game', 'assets')
# name: (take, longest length in s or None, fade-out ms, warm = harmonics added to bass so small speakers can play it, format)
R = {
    'tap': ('tap_1', 0.20, 40, 0, 'wav'), 'hover': ('hover_2', 0.12, 30, 0, 'wav'), 'deal': ('deal_2', 0.20, 40, 0, 'wav'),
    'open': ('open_1', 0.60, 120, 0, 'wav'), 'deny': ('deny_2', 0.22, 50, 0.45, 'wav'),
    'coin': ('coin_2', 0.16, 40, 0, 'wav'), 'pour': ('pour_2', 1.90, 350, 0, 'mp3'), 'claim': ('claim_2', 0.90, 200, 0, 'wav'),
    'buy': ('buy_2', 0.85, 200, 0, 'wav'), 'levelup': ('levelup_2', 1.15, 200, 0, 'wav'),
    'plink': ('plink_1', 0.36, 80, 0, 'wav'), 'crit': ('crit_2', 0.75, 200, 0, 'wav'), 'seg': ('seg_1', 0.14, 40, 0, 'wav'),
    'lock': ('lock_2', 1.10, 250, 0.2, 'wav'), 'rise': ('rise_2', 2.80, 250, 0, 'mp3'), 'print': ('print_2', 0.40, 120, 0.35, 'wav'),
    'reel': ('reel_1', 1.70, 120, 0, 'wav'), 'stamp': ('stamp_1', 0.16, 50, 0.25, 'wav'), 'iris': ('iris_2', 0.62, 150, 0, 'wav'),
    'title': ('title_2', 1.30, 300, 0.2, 'wav'), 'bell': ('bell_3', 1.35, 300, 0, 'wav'), 'launch': ('launch_2', 1.95, 400, 0.25, 'mp3'),
    'boss': ('boss_1', 1.40, 300, 0.4, 'wav'),
    # Training and Upgrades (they had only synth beeps), and two more coins so a stream of them is not one sound repeated
    'hit': ('hit_1', 0.45, 60, 0.2, 'wav'), 'hitp': ('hitp_1', 0.50, 120, 0.2, 'wav'), 'shatter': ('shatter_1', 1.70, 400, 0.35, 'wav'), 'roar': ('roar_2', 1.10, 300, 0.3, 'wav'),
    'star': ('star_1', 0.75, 200, 0, 'wav'), 'comet': ('comet_2', 0.50, 150, 0, 'wav'), 'constel': ('constel_1', 1.40, 300, 0, 'wav'),
    'coin2': ('coin_1', 0.20, 50, 0, 'wav'), 'coin3': ('coin_3', 0.25, 50, 0, 'wav'),
}
def aweight(f):
    f2 = f * f; ra = (12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2) + 1e-30); return ra * 1.2589
def loud(x):           # A-weighted level of the loudest 100 ms
    n = int(0.1 * SR)
    if len(x) < n: x = np.pad(x, (0, n - len(x)))
    e = np.convolve(x * x, np.ones(n) / n, 'valid'); i = int(np.argmax(e)); seg = x[i:i + n]
    sp = np.fft.rfft(seg * np.hanning(n)); fr = np.fft.rfftfreq(n, 1 / SR); return 10 * np.log10((np.abs(sp * aweight(fr)) ** 2).sum() / n / n * 4 + 1e-20)
def warm(x, amt):
    if not amt: return x
    sp = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); low = np.fft.irfft(sp * (fr < 240), len(x))
    h = np.tanh(low / (np.abs(low).max() + 1e-9) * 5); hs = np.fft.rfft(h); h = np.fft.irfft(hs * ((fr > 200) & (fr < 1800)), len(x))
    return x + amt * h * np.abs(low).max() / (np.abs(h).max() + 1e-9)
def cut(x, longest, fade):
    e = np.abs(x); thr = e.max() * 10 ** (-40 / 20); i0 = max(0, int(np.argmax(e > thr)) - int(0.003 * SR)); x = x[i0:]
    if longest: x = x[:int(longest * SR)]
    live = np.where(np.abs(x) > np.abs(x).max() * 10 ** (-52 / 20))[0]; x = x[:min(len(x), live[-1] + int(0.02 * SR))]
    n = min(len(x), int(fade / 1000 * SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n) ** 2; return x
def write(name, x, fmt, bitrate='128k', ch=1):
    wav = os.path.join(here, 'tmp_' + name + '.wav'); pcm = (np.clip(x, -1, 1) * 32767).astype('<i2')
    w = wave.open(wav, 'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
    dst = os.path.join(OUT, 's_' + name + '.' + fmt)
    if fmt == 'wav': os.replace(wav, dst)
    else: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', bitrate, dst], check=True); os.remove(wav)
    return os.path.getsize(dst)
sheet = {}; TARGET = -20.0
for name, (take, longest, fade, w, fmt) in R.items():
    x = cut(warm(load(os.path.join(here, 'raw', take + '.mp3')), w), longest, fade)
    g = 10 ** ((TARGET - loud(x)) / 20); g = min(g, 0.89 / (np.abs(x).max() + 1e-9)); x = x * g
    size = write(name, x, fmt); sheet[name] = dict(file='s_' + name + '.' + fmt, len=round(len(x) / SR, 3), peak=round(20 * np.log10(np.abs(x).max()), 1), loud=round(loud(x), 1), kb=size // 1024)
# the sea bed: levelled by its average, played very low; the music: stereo kept, levelled by its average, never clipped
x = load(os.path.join(here, 'raw', 'sea_2.mp3')); x = x * 10 ** ((-27 - 20 * np.log10(np.sqrt((x ** 2).mean()))) / 20); x = np.tanh(x * 1.5) / 1.5
sheet['sea'] = dict(file='s_sea.wav', len=round(len(x) / SR, 2), kb=write('sea', x, 'wav') // 1024)      # wav: a looped mp3 has a gap at the seam
for name, take in (('theme', 'theme_1'), ('sail', 'sail_2')):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(here, 'raw', take + '.mp3'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    s = np.frombuffer(raw, dtype=np.float32).astype(np.float64); s = s * 10 ** ((-19 - 20 * np.log10(np.sqrt((s ** 2).mean()))) / 20); s = np.tanh(s * 1.1) / 1.1
    sheet[name] = dict(file='s_' + name + '.mp3', len=round(len(s) / 2 / SR, 2), peak=round(20 * np.log10(np.abs(s).max()), 1), kb=write(name, s, 'mp3', '128k', 2) // 1024)
json.dump(sheet, open(os.path.join(here, 'sheet.json'), 'w'), indent=1)
for k, v in sheet.items(): print('%-8s' % k, v)
print('total KB', sum(v['kb'] for v in sheet.values()))
