#!/usr/bin/env python3
"""qc.py (Opus 5.5, 2026-12-16 ~22:45 UTC, owner 215: the AI panel only sees still frames, so the measurable faults are MEASURED here).
Usage: python3 tools/judge/qc.py video.mp4 [more.mp4 ...] [--outro 4.6]
Per video: length, loudness (integrated LUFS) and true peak, the first frame's brightness, black stretches (blackdetect),
frozen stretches over 1.0 s (freezedetect), outside the last --outro seconds (the standard outro holds on purpose).
Prints PASS / WARN lines; exit code 1 if any FAIL. Rules from docs/army/VIDEO-LESSONS.md:
  FAIL: frame 0 near-black (mean luma < 20/255); a black stretch >= 0.4 s before the outro; a frozen stretch >= 1.5 s before the outro;
        true peak > -0.5 dBTP; loudness outside -17..-13 LUFS.
  WARN: a frozen stretch 1.0-1.5 s; frame 0 dark (< 45); length outside 7-30 s; true peak > -1.0 dBTP.
"""
import sys, re, subprocess

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, stdin=subprocess.DEVNULL)

def qc(v, outro):
    out = []; fail = False
    d = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v]).stdout.strip() or 0)
    end = max(0.0, d - outro)
    e = run(['ffmpeg', '-nostats', '-i', v, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', e); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)
    I = float(I[-1]) if I else None; P = float(P[-1]) if P else None
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-frames:v', '1', '-vf', 'scale=108:192,format=gray', '-f', 'rawvideo', '-'], capture_output=True, stdin=subprocess.DEVNULL).stdout
    luma = sum(raw) / max(1, len(raw))
    bd = run(['ffmpeg', '-nostats', '-i', v, '-vf', 'blackdetect=d=0.2:pic_th=0.92:pix_th=0.08', '-an', '-f', 'null', '-']).stderr
    blacks = [(float(a), float(b)) for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bd)]
    fz = run(['ffmpeg', '-nostats', '-i', v, '-vf', 'freezedetect=n=0.003:d=1.0', '-an', '-f', 'null', '-']).stderr
    fs = [float(x) for x in re.findall(r'freeze_start: ([\d.]+)', fz)]; fe = [float(x) for x in re.findall(r'freeze_end: ([\d.]+)', fz)]
    freezes = list(zip(fs, fe + [d] * (len(fs) - len(fe))))
    def flag(level, msg):
        nonlocal fail
        if level == 'FAIL': fail = True
        out.append(f'  {level}: {msg}')
    if luma < 20: flag('FAIL', f'frame 0 is near-black (mean luma {luma:.0f}/255)')
    elif luma < 45: flag('WARN', f'frame 0 is dark (mean luma {luma:.0f}/255)')
    for a, b in blacks:
        if a < end and b - a >= 0.4: flag('FAIL', f'black {a:.2f}-{b:.2f} s ({b - a:.2f} s) before the outro')
    for a, b in freezes:
        if a < end:
            L = min(b, end) - a
            if L >= 1.5: flag('FAIL', f'frozen {a:.2f}-{min(b, end):.2f} s ({L:.2f} s)')
            elif L >= 1.0: flag('WARN', f'frozen {a:.2f}-{min(b, end):.2f} s ({L:.2f} s)')
    if I is None or not (-17 <= I <= -13): flag('FAIL', f'loudness {I} LUFS (want -15, ok -17..-13)')
    if P is not None and P > -0.5: flag('FAIL', f'true peak {P} dBTP (want <= -1)')
    elif P is not None and P > -1.0: flag('WARN', f'true peak {P} dBTP (want <= -1)')
    if not (7 <= d <= 30): flag('WARN', f'length {d:.1f} s')
    head = f'{"FAIL" if fail else ("WARN" if any("WARN" in o for o in out) else "PASS")} {v}  ({d:.1f} s, {I} LUFS, TP {P}, frame0 luma {luma:.0f})'
    return fail, [head] + out

if __name__ == '__main__':
    a = sys.argv[1:]; outro = 4.6
    if '--outro' in a: i = a.index('--outro'); outro = float(a[i + 1]); del a[i:i + 2]
    anyfail = False
    for v in a:
        f, lines = qc(v, outro); anyfail |= f; print('\n'.join(lines))
    sys.exit(1 if anyfail else 0)
