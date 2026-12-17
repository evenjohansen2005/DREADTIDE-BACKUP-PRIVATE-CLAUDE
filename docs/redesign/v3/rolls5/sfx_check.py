# Measure every sound in a folder: python sfx_check.py <folder>
# I cannot hear audio, so this is the check: where it starts, how long it really is, how loud, how deep or bright.
import subprocess, sys, os, numpy as np

SR = 44100

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def measure(x):
    n = len(x); win = int(SR * 0.005)
    env = np.sqrt(np.convolve(x * x, np.ones(win) / win, mode='same') + 1e-12)
    peak = float(np.max(np.abs(x)) + 1e-9); pe = float(env.max())
    on = int(np.argmax(env > pe * 10 ** (-30 / 20)))                    # first moment within 30 dB of the loudest
    above = np.nonzero(env > pe * 10 ** (-40 / 20))[0]; end = int(above[-1]) if len(above) else n
    sp = np.abs(np.fft.rfft(x * np.hanning(n))) ** 2; f = np.fft.rfftfreq(n, 1 / SR); tot = sp.sum() + 1e-12
    return dict(dur=n / SR, peak=20 * np.log10(peak), rms=20 * np.log10(np.sqrt(np.mean(x * x)) + 1e-9), onset=on / SR, top=float(np.argmax(env)) / SR, end=end / SR,
                low=float(sp[f < 150].sum() / tot), high=float(sp[f > 4000].sum() / tot), cen=float((sp * f).sum() / tot),
                bands=[10 * np.log10(sp[(f >= lo) & (f < hi)].sum() / tot + 1e-9) for lo, hi in ((0, 80), (80, 250), (250, 2000), (2000, 8000), (8000, 30000))])

if __name__ == '__main__':
    d = sys.argv[1]
    print('%-16s %5s %6s %6s %6s %6s %6s %6s | share of the energy in dB: %s' % ('name', 'dur', 'peak', 'rms', 'onset', 'top', 'end', 'centre', 'sub<80  80-250  250-2k  2k-8k  8k+'))
    for fn in sorted(os.listdir(d)):
        if not fn.lower().endswith(('.mp3', '.ogg', '.wav', '.webm')): continue
        m = measure(load(os.path.join(d, fn)))
        print('%-16s %5.2f %6.1f %6.1f %6.3f %6.3f %6.2f %6.0f | %s' % (os.path.splitext(fn)[0], m['dur'], m['peak'], m['rms'], m['onset'], m['top'], m['end'], m['cen'], '  '.join('%6.1f' % v for v in m['bands'])))
