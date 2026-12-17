# Measures the music takes: tempo, key, whether it starts on a hit, how even the energy is (a "breakdown" shows as a low window), how it ends.
import numpy as np, os, sys
from measure import load, SR, here
NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]); MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
def key(x):
    N = 8192; hop = 4096; ch = np.zeros(12); fr = np.fft.rfftfreq(N, 1 / SR); ok = (fr > 80) & (fr < 2000); pc = (np.round(12 * np.log2(fr[ok] / 261.626)) % 12).astype(int)
    for i in range(0, len(x) - N, hop):
        sp = np.abs(np.fft.rfft(x[i:i + N] * np.hanning(N)))[ok]; np.add.at(ch, pc, sp)
    best = []
    for k in range(12):
        best.append((np.corrcoef(np.roll(MAJ, k), ch)[0, 1], NOTES[k] + ' major')); best.append((np.corrcoef(np.roll(MIN, k), ch)[0, 1], NOTES[k] + ' minor'))
    best.sort(reverse=True); return best[:3], ch / ch.max()
def tempo(x):
    n = 512; k = len(x) // n; e = np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(axis=1)); d = np.maximum(0, np.diff(e)); d -= d.mean(); fps = SR / n
    ac = np.correlate(d, d, 'full')[len(d) - 1:]; out = []
    for bpm in range(70, 181):
        lag = 60 / bpm * fps; i = int(lag); f = lag - i; out.append((ac[i] * (1 - f) + ac[i + 1] * f, bpm))
    out.sort(reverse=True); return [b for _, b in out[:3]]
for nm in ['theme_1', 'theme_2', 'sail_1', 'sail_2']:
    x = load(os.path.join(here, 'raw', nm + '.mp3')); dur = len(x) / SR
    db = lambda a: 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
    win = [db(x[int(i * SR):int((i + 6) * SR)]) for i in np.arange(0, dur - 6, 6)]; allr = db(x)
    ks, ch = key(x); sp = np.abs(np.fft.rfft(x[:SR * 30])) ** 2; fr = np.fft.rfftfreq(SR * 30, 1 / SR); tot = sp.sum()
    print(nm, '%.1fs' % dur, 'peak %.1f dB' % (20 * np.log10(np.abs(x).max())), 'level %.1f dB' % allr)
    print('   tempo guesses', tempo(x[:SR * 60]), '| key', ', '.join('%s %.2f' % (k, c) for c, k in ks))
    print('   first 0.15 s %.1f, first 1 s %.1f, first 3 s %.1f, last 4 s %.1f, last 1 s %.1f dB' % (db(x[:int(.15 * SR)]), db(x[:SR]), db(x[:3 * SR]), db(x[-4 * SR:]), db(x[-SR:])))
    print('   6 s windows: ' + ' '.join('%.0f' % w for w in win), '| quietest %.1f under the average' % (allr - min(win)))
    print('   balance: under 250 Hz %d%%, 250-2500 %d%%, above %d%%' % (100 * sp[fr < 250].sum() / tot, 100 * sp[(fr >= 250) & (fr < 2500)].sum() / tot, 100 * sp[fr >= 2500].sum() / tot))
