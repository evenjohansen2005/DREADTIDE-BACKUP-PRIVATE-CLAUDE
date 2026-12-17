# I cannot hear. This measures every take so a choice can be made on numbers:
# len = seconds of real sound, on = ms of silence before it starts, pk = peak dB, cen = brightness (Hz), lo/mid/hi = share of energy
# under 250 Hz / 250-2500 / above, hits = separate loud events, f0 = strongest pitch (Hz) and how tonal it is (0-1), tail = ms to fall 30 dB after the peak.
import subprocess, sys, os, glob, numpy as np
SR = 44100
here = os.path.dirname(os.path.abspath(__file__))
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)
def env(x, ms=5):
    n = int(SR * ms / 1000); k = len(x) // n
    return np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(axis=1) + 1e-12), n
def measure(x):
    pk = np.abs(x).max() + 1e-9; e, n = env(x); ed = 20 * np.log10(e / e.max())
    live = np.where(ed > -40)[0]; on = live[0] * n / SR * 1000; end = live[-1] * n / SR
    ip = int(np.argmax(e)); after = np.where(ed[ip:] < -30)[0]; tail = (after[0] * n / SR * 1000) if len(after) else (len(e) - ip) * n / SR * 1000
    seg = x[live[0] * n:(live[-1] + 1) * n]
    sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; fr = np.fft.rfftfreq(len(seg), 1 / SR); tot = sp.sum() + 1e-12
    cen = (sp * fr).sum() / tot; lo = sp[fr < 250].sum() / tot; mid = sp[(fr >= 250) & (fr < 2500)].sum() / tot; hi = sp[fr >= 2500].sum() / tot
    band = (fr > 150) & (fr < 6000); i0 = np.argmax(sp * band); f0 = fr[i0]; w = (fr > f0 * 0.97) & (fr < f0 * 1.03); tonal = sp[w].sum() / (sp[band].sum() + 1e-12)
    # separate events: envelope (20 ms) local peaks above -14 dB, at least 90 ms apart
    e2, n2 = env(x, 20); d2 = 20 * np.log10(e2 / e2.max()); hits = 0; last = -99
    for i in range(1, len(e2) - 1):
        if d2[i] > -14 and e2[i] >= e2[i - 1] and e2[i] > e2[i + 1] and (i - last) * 20 >= 90 and (i < 2 or d2[i] - d2[max(0, i - 3):i].min() > 6): hits += 1; last = i
    return dict(len=end - on / 1000, on=on, pk=20 * np.log10(pk), cen=cen, lo=lo, mid=mid, hi=hi, hits=hits, f0=f0, tonal=tonal, tail=tail, rms=20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9))
if __name__ == '__main__':
    pat = sys.argv[1] if len(sys.argv) > 1 else '*'
    print('take        len   on  pk   rms   cen   lo  mid  hi hits  f0    ton tail')
    for f in sorted(glob.glob(os.path.join(here, 'raw', pat + '.mp3'))):
        nm = os.path.basename(f)[:-4]
        if nm.startswith(('theme', 'sail')): continue
        m = measure(load(f))
        print('%-10s %4.2f %4.0f %4.1f %5.1f %5.0f %3.0f %3.0f %3.0f %3d %6.0f %4.2f %4.0f' % (nm, m['len'], m['on'], m['pk'], m['rms'], m['cen'], m['lo'] * 100, m['mid'] * 100, m['hi'] * 100, m['hits'], m['f0'], m['tonal'], m['tail']))
