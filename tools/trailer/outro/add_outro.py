#!/usr/bin/env python3
"""Append the standard DREADTIDE outro to any video.
python3 tools/trailer/outro/add_outro.py in.mp4 out.mp4 --logo L2|L3 [--cut-tail SECONDS] [--vo dave|cat|whisper|none]
Removes the last --cut-tail seconds of the input (the old logo card), appends outro-<logo>.mp4 with a 0.1 s cross-cut,
mixes sting.wav (at the outro's start+0.1 s) and the voice tag (start+0.2 s) over the outro, then loudnorm
two-pass to -15 LUFS integrated, true peak <= -1 dBTP. Output 1080x1920, 30 fps, H.264 + AAC."""
import argparse, json, os, re, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('inp'); ap.add_argument('out')
ap.add_argument('--logo', required=True, choices=['L2', 'L3'])
ap.add_argument('--cut-tail', type=float, default=0.0)
ap.add_argument('--vo', default='dave', choices=['dave', 'cat', 'whisper', 'none'])
a = ap.parse_args()
X = 0.1  # cross-cut length
def run(cmd, **k): return subprocess.run(cmd, check=True, text=True, **k)
def dur(f, s='v:0'):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', s, '-show_entries', 'stream=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout.split()[0])
keep = dur(a.inp) - a.cut_tail
if keep <= X: sys.exit('nothing left after --cut-tail')
outro = f'{H}/outro-{a.logo}.mp4'
T0 = keep - X                      # outro t=0 on the final timeline
od = dur(outro)  # (2026-12-16 owner 213: the outro is now ~4.6 s, read from the file)
total = T0 + od
has_a = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', a.inp],
                       capture_output=True, text=True).stdout.strip() != ''
ms = lambda s: int(round(s * 1000))
fc = [f'[0:v]trim=0:{keep:.3f},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p[v0]',
      f'[1:v]setpts=PTS-STARTPTS,fps=30,format=yuv420p[v1]',
      f'[v0][v1]xfade=transition=fade:duration={X}:offset={T0:.3f},format=yuv420p[v]']
parts = []
if has_a:
    # (2026-12-16, owner 220: "not for long" was cut to "LON"): the input's audio is NOT cut where the picture cuts; it runs on under the
    # outro for up to 1.6 s (the end of the last spoken line), then fades out over 0.4 s.
    atail = keep + min(a.cut_tail, 1.6)
    fc.append(f'[0:a]atrim=0:{atail:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,afade=t=out:st={max(0, atail - 0.4):.3f}:d=0.4[a0]')
    parts.append('[a0]')
fc.append(f'[2:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.55,adelay={ms(T0 + 0.1)}|{ms(T0 + 0.1)}[st]'); parts.append('[st]')
inputs = ['-i', a.inp, '-i', outro, '-i', f'{H}/sting.wav']
if a.vo != 'none':
    inputs += ['-i', f'{H}/vo-{a.vo}.wav']
    fc.append(f'[3:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.3,adelay={ms(T0 + 0.2)}|{ms(T0 + 0.2)}[vo]'); parts.append('[vo]')
fc.append(f'{"".join(parts)}amix=inputs={len(parts)}:normalize=0:duration=longest,atrim=0:{total:.3f},apad=whole_dur={total:.3f}[mix]')
vfc = [x for x in fc if x.endswith('[v0]') or x.endswith('[v1]') or x.endswith('[v]')]
afc = [x for x in fc if x not in vfc]
base = ['ffmpeg', '-v', 'error', '-y'] + inputs
AF = ['-filter_complex', ';'.join(afc)]
tmp = a.out + '.tmp.wav'
run(base + AF + ['-map', '[mix]', '-ar', '44100', tmp.replace('.wav', '.pre.wav')])
pre = tmp.replace('.wav', '.pre.wav')
# pass 1 measure
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S).group(0))
ln = (f'loudnorm=I=-15:TP=-1.5:LRA=11:measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:measured_LRA={m["input_lra"]}'
      f':measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}:linear=true,alimiter=limit=0.84:level=false')
run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', ln, '-ar', '44100', tmp])
run(base + ['-i', tmp, '-filter_complex', ';'.join(vfc), '-map', '[v]', '-map', f'{len(inputs)//2}:a',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', f'{total:.3f}', '-movflags', '+faststart', a.out])
os.remove(pre); os.remove(tmp)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', a.out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
s = r[r.rfind('Summary'):]
print(a.out, f'{total:.2f}s', re.search(r'I:\s+(-?[\d.]+) LUFS', s).group(0), re.search(r'Peak:\s+(-?[\d.]+) dBFS', s).group(0))
