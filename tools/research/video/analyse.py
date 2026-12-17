#!/usr/bin/env python3
"""analyse.py: measure one or many short videos -> one JSON per video + a first-3-seconds contact sheet.

Usage: python3 -I analyse.py <dir-with-mp4s> <outdir> [--whisper base|small] [--only ID,ID]
Per video (<outdir>/<id>.json):
  duration, fps, size; info.json metadata if present (views, likes, comments, uploader, upload_date, title)
  frames: 0, 0.25 ... 3.0 s, then every 2 s  -> <outdir>/<id>/f_XX.XX.jpg (360 px wide)
  sheet: <outdir>/<id>_sheet.jpg (the 13 frames of 0-3 s, labelled)  <- look at these yourself for text on screen / what happens
  cuts: PySceneDetect ContentDetector (threshold 27, min 4 frames) -> cut times, cuts in 0-3 s, cuts per 10 s, mean shot length
  loudness: ffmpeg ebur128 momentary (400 ms) every 0.1 s -> integrated LUFS, curve at 0.5 s steps, loudness at 0-1 s vs median
  words: subtitles (.vtt) if present else faster-whisper (word timestamps) -> full text, words in 0-3 s, words per second, first word time
  speech_cover: share of the video's seconds that contain speech (whisper segments); NOT a music detector
Needs: ffmpeg, pip install --user scenedetect opencv-python-headless faster-whisper. Whisper model downloads from HuggingFace once.
"""
import json, os, re, subprocess, sys, glob, statistics, site
# python3 -I (isolated) drops the user site-packages where pip --user installs; add it back explicitly
if site.getusersitepackages() not in sys.path: sys.path.append(site.getusersitepackages())

def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def probe(path):
    p = sh(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration", "-of", "json", path])
    j = json.loads(p.stdout)
    s = j["streams"][0]; num, den = s["r_frame_rate"].split("/")
    return float(j["format"]["duration"]), float(num) / float(den), s["width"], s["height"]

def frames(path, dur, d):
    os.makedirs(d, exist_ok=True)
    ts = [round(i * 0.25, 2) for i in range(13)] + [float(t) for t in range(5, int(dur), 2)]
    out = []
    for t in ts:
        if t >= dur: continue
        f = os.path.join(d, "f_%05.2f.jpg" % t)
        if not os.path.exists(f):
            sh(["ffmpeg", "-v", "error", "-ss", str(t), "-i", path, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", f, "-y"])
        if os.path.exists(f): out.append(f)
    return out

def sheet(d, outjpg):
    fs = sorted(glob.glob(os.path.join(d, "f_0*.jpg")))[:13]
    if not fs: return
    # tile 7x2, 180 px wide each, labelled with the time
    inputs = []
    for f in fs: inputs += ["-i", f]
    n = len(fs)
    chains = ";".join("[%d:v]scale=180:-2,drawtext=text='%s':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.7[v%d]" % (i, os.path.basename(f)[2:7], i) for i, f in enumerate(fs))
    while n < 14:
        chains += ";color=black:s=180x320[v%d]" % n; n += 1
    lay = "|".join("%d_%d" % ((i % 7) * 180, (i // 7) * 320) for i in range(14))
    chains += ";" + "".join("[v%d]" % i for i in range(14)) + "xstack=inputs=14:layout=%s:fill=black[o]" % lay
    sh(["ffmpeg", "-v", "error"] + inputs + ["-filter_complex", chains, "-map", "[o]", "-q:v", "5", outjpg, "-y"])

def cuts(path, fps):
    try:
        from scenedetect import detect, ContentDetector
        scenes = detect(path, ContentDetector(threshold=27, min_scene_len=4))
        return [round(s[0].get_seconds(), 2) for s in scenes[1:]]
    except Exception as e:
        return None

def loudness(path):
    p = sh(["ffmpeg", "-nostats", "-i", path, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"])
    curve = []
    for m in re.finditer(r"t:\s*([\d.]+)\s+TARGET.*?M:\s*(-?[\d.]+|-inf)", p.stderr):
        t = float(m.group(1)); v = m.group(2)
        curve.append((t, -70.0 if v == "-inf" else max(-70.0, float(v))))
    integ = re.search(r"Integrated loudness:\s*I:\s*(-?[\d.]+)", p.stderr)
    return (float(integ.group(1)) if integ else None), curve

_model = None
def transcribe(path, size):
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel(size, device="cpu", compute_type="int8")
    # decode with ffmpeg ourselves (faster-whisper's PyAV path breaks with av>=19: 'metadata_errors')
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    segs, info = _model.transcribe(audio, word_timestamps=True, vad_filter=True)
    words, spans = [], []
    for s in segs:
        spans.append((s.start, s.end))
        for w in (s.words or []):
            words.append((round(w.start, 2), round(w.end, 2), w.word.strip()))
    return words, spans, info.language

def vtt_words(vtt):
    words = []
    for m in re.finditer(r"(\d+):(\d+):([\d.]+) --> [\d:.]+[^\n]*\n(.+?)(?:\n\n|\Z)", open(vtt).read(), re.S):
        t = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
        for w in re.sub(r"<[^>]+>", "", m.group(4)).split():
            words.append((round(t, 2), round(t, 2), w))
    return words

def main():
    src, outdir = sys.argv[1], sys.argv[2]
    size = sys.argv[sys.argv.index("--whisper") + 1] if "--whisper" in sys.argv else "base"
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
    os.makedirs(outdir, exist_ok=True)
    for path in sorted(glob.glob(os.path.join(src, "*.mp4"))):
        vid = os.path.splitext(os.path.basename(path))[0]
        if only and vid not in only: continue
        outj = os.path.join(outdir, vid + ".json")
        if os.path.exists(outj): continue
        meta = {}
        info = os.path.join(src, vid + ".info.json")
        if os.path.exists(info):
            i = json.load(open(info))
            meta = {k: i.get(k) for k in ("webpage_url", "extractor", "uploader", "channel", "title", "description", "view_count", "like_count", "comment_count", "repost_count", "upload_date", "track", "artist")}
        dur, fps, w, h = probe(path)
        d = os.path.join(outdir, vid)
        fr = frames(path, dur, d); sheet(d, os.path.join(outdir, vid + "_sheet.jpg"))
        c = cuts(path, fps)
        integ, curve = loudness(path)
        half = {}
        for t, v in curve:
            k = round(int(t * 2) / 2, 1); half.setdefault(k, []).append(v)
        lcurve = [(k, round(max(v), 1)) for k, v in sorted(half.items())]
        vals = [v for _, v in lcurve if v > -69]
        med = statistics.median(vals) if vals else None
        first1 = max([v for k, v in lcurve if k < 1.0] or [-70])
        vtts = glob.glob(os.path.join(src, vid + "*.vtt"))
        spans = []
        # whisper always (word timing); platform subtitles kept as text only (their cues are lines, not words)
        try: words, spans, lang = transcribe(path, size)
        except Exception as e: words, lang = [], "error: %s" % e
        subs_text = " ".join(w for _, _, w in vtt_words(vtts[0])) if vtts else None
        speech = sum(min(e, dur) - s for s, e in spans) / dur if spans else None
        res = dict(id=vid, meta=meta, duration=round(dur, 2), fps=round(fps, 2), size=[w, h],
                   cuts=c, cuts_0_3=(len([x for x in c if x <= 3.0]) if c is not None else None),
                   cuts_per_10s=(round(len(c) / dur * 10, 2) if c is not None else None),
                   mean_shot_s=(round(dur / (len(c) + 1), 2) if c is not None else None),
                   lufs_integrated=integ, loud_curve_0p5s=lcurve, loud_first1s_max=first1, loud_median=med,
                   transcript=" ".join(w for _, _, w in words), words_0_3=len([1 for s, _, _ in words if s < 3.0]),
                   words_0_3_text=" ".join(w for s, _, w in words if s < 3.0),
                   first_word_s=(words[0][0] if words else None),
                   words_per_s=(round(len(words) / dur, 2) if words else 0), speech_cover=(round(speech, 2) if speech is not None else None),
                   transcript_source=lang, platform_subs=subs_text, frames=[os.path.basename(f) for f in fr])
        json.dump(res, open(outj, "w"), indent=1)
        print(vid, res["duration"], "cuts", res["cuts_0_3"], res["cuts_per_10s"], "words0-3", res["words_0_3"], "LUFS", integ, flush=True)

if __name__ == "__main__":
    main()
