#!/usr/bin/env python3
"""voice.py (VIDEO FACTORY, Opus 5.5, 2026-12-16): one spoken line -> a cached, silence-trimmed, level-matched wav.

    python3 voice.py "[amazed] The sea gave me 26 million luck." --voice dave [--model eleven_v3] [--tempo 1.1]
    python3 voice.py --list                      # what is in the cache (text, voice, model, seconds)
    python3 voice.py --bed hype "dark pirate trap beat, heavy 808, loopable" 20   # a music/ambience bed -> beds/hype.wav

From Python:  import voice; path, seconds = voice.get(text, voice='dave', model='eleven_v3', settings=None, tempo=1.0)

* The cache name is a hash of (text, voice id, model, settings): the API is NEVER called twice for the same line.
  factory/voicecache/<hash>.mp3 (raw), <hash>.wav (trimmed, -16 LUFS, 44.1 kHz stereo), <hash>.json (what it is),
  <hash>-t<tempo>.wav (a tempo-changed copy, pitch kept, made locally with atempo).
* ElevenLabs: header "xi-api-key: dummy" (the network proxy puts the real key in). No key is read, printed or stored here.
* Voices (name -> id): dave, cat, river, liam, lyan, jessica, charlie, laura. Only these; the cloned voices on the account are refused.
* NO WHISPER (owner 212): any [whisper...] tag is removed (with a warning). Use a low, slow normal voice + emotion tags instead.
* eleven_v3 understands tags: [amazed] [gasps] [excited] [shocked] [nervous] [laughs] [sighs] [sarcastic] [deadpan] [curious] [awe] ...
  eleven_multilingual_v2 would READ tags aloud, so they are stripped for v2.
"""
import hashlib, json, os, re, subprocess, sys, time

H = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(H, 'voicecache')
BEDS = os.path.join(H, 'beds')
VOICES = {'dave': '7Nn6g4wKiuh6PdenI9wx', 'cat': '54Cze5LrTSyLgbO6Fhlc', 'river': 'SAz9YHcvj6GT2YYXdXww',
          'liam': 'TX3LPaxmHKxFdv7VOQHJ', 'lyan': 'tnVKC6NjwhdRxoQIfKue', 'jessica': 'cgSgspJ2msm6clMCkdW9',
          'charlie': 'IKne3meq5aSn9XLyUdCD', 'laura': 'FGY2WhTYpPnrIDTdsKH5'}
MODELS = ('eleven_v3', 'eleven_multilingual_v2')
DEFAULT_SETTINGS = {'eleven_v3': {'stability': 0.5, 'similarity_boost': 0.75},
                    'eleven_multilingual_v2': {'stability': 0.4, 'similarity_boost': 0.8, 'style': 0.3, 'use_speaker_boost': True}}
TARGET_LUFS = -16.0


def _run(cmd, **k):
    return subprocess.run(cmd, capture_output=True, text=True, stdin=subprocess.DEVNULL, **k)


def duration(path):
    return float(_run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).stdout.strip() or 0)


def clean_text(text, model):
    t = text
    if re.search(r'\[[^\]]*whisper[^\]]*\]', t, re.I):
        print('voice.py: WARNING whisper tag removed (owner 212: no whisper voices)', file=sys.stderr)
        t = re.sub(r'\[[^\]]*whisper[^\]]*\]', '', t, flags=re.I)
    if model != 'eleven_v3':
        t = re.sub(r'\[[^\]]*\]', '', t)
    return re.sub(r'\s+', ' ', t).strip()


def voice_id(v):
    if v in VOICES: return VOICES[v]
    if v in VOICES.values(): return v
    raise SystemExit(f'voice.py: unknown voice {v!r}; allowed: {", ".join(VOICES)} (the cloned voices are never used)')


def _key(text, vid, model, settings):
    return hashlib.sha1(json.dumps([text, vid, model, settings], sort_keys=True).encode()).hexdigest()[:16]


def _tts(text, vid, model, settings, out_mp3):
    body = json.dumps({'text': text, 'model_id': model, 'voice_settings': settings})
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128'
    for attempt in range(4):
        tmp = out_mp3 + '.part'
        r = _run(['curl', '-sS', '-X', 'POST', url, '-H', 'xi-api-key: dummy', '-H', 'Content-Type: application/json',
                  '-H', 'Accept: audio/mpeg', '--data-binary', body, '-o', tmp, '-w', '%{http_code}', '--max-time', '120'])
        code = r.stdout.strip()
        data = open(tmp, 'rb').read(4) if os.path.exists(tmp) else b''
        if code == '200' and (data[:3] == b'ID3' or data[:1] == b'\xff'):
            os.replace(tmp, out_mp3); return
        msg = open(tmp, 'rb').read(300).decode('utf8', 'replace') if os.path.exists(tmp) else r.stderr[-300:]
        if os.path.exists(tmp): os.remove(tmp)
        if code in ('429', '500', '502', '503', '504') or code == '000':
            time.sleep(3 + 5 * attempt); continue
        raise RuntimeError(f'ElevenLabs TTS failed (HTTP {code}): {msg}')
    raise RuntimeError('ElevenLabs TTS failed after retries')


def _loudness(path):
    e = _run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-']).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', e)
    return float(m[-1]) if m else None


def get(text, voice='dave', model='eleven_v3', settings=None, tempo=1.0):
    """Return (wav path, seconds). Calls the API only if this exact line was never made."""
    if model not in MODELS: raise SystemExit(f'voice.py: model must be one of {MODELS}')
    vid = voice_id(voice)
    txt = clean_text(text, model)
    st = dict(DEFAULT_SETTINGS[model]); st.update(settings or {})
    if model == 'eleven_v3':  # v3 only accepts these stabilities
        st['stability'] = min((0.0, 0.5, 1.0), key=lambda s: abs(s - float(st.get('stability', 0.5))))
    os.makedirs(CACHE, exist_ok=True)
    k = _key(txt, vid, model, st)
    base = os.path.join(CACHE, k)
    with open(base + '.lock', 'a+b') as lk:
        if os.name == 'nt':
            import msvcrt
            lk.seek(0)
            msvcrt.locking(lk.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(lk, fcntl.LOCK_EX)
        if not os.path.exists(base + '.wav'):
            if not os.path.exists(base + '.mp3'):
                _tts(txt, vid, model, st, base + '.mp3')
            # trim the ends, and TIGHTEN pauses inside the line (v3 pauses a lot): any pause > 0.25 s keeps only 0.12 s
            trim = ('silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03,'
                    'silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-42dB:stop_silence=0.12,areverse,'
                    'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,'
                    'aformat=sample_rates=44100:channel_layouts=stereo')
            _run(['ffmpeg', '-v', 'error', '-y', '-i', base + '.mp3', '-af', trim, base + '.t.wav'], check=True)
            L = _loudness(base + '.t.wav')
            g = 0.0 if L is None or L < -70 else max(-12.0, min(14.0, TARGET_LUFS - L))
            _run(['ffmpeg', '-v', 'error', '-y', '-i', base + '.t.wav', '-af', f'volume={g:.2f}dB,alimiter=limit=0.95:level=false',
                  base + '.wav'], check=True)
            os.remove(base + '.t.wav')
            json.dump({'text': txt, 'asked': text, 'voice': voice, 'voice_id': vid, 'model': model, 'settings': st,
                       'seconds': round(duration(base + '.wav'), 3), 'made': time.strftime('%Y-%m-%d %H:%M:%S')},
                      open(base + '.json', 'w'), indent=1)
        out = base + '.wav'
        tempo = float(tempo or 1.0)
        if abs(tempo - 1.0) > 0.005:
            tempo = max(0.6, min(1.6, tempo))
            out = f'{base}-t{tempo:.2f}.wav'
            if not os.path.exists(out):
                _run(['ffmpeg', '-v', 'error', '-y', '-i', base + '.wav', '-af', f'atempo={tempo:.3f}', out], check=True)
    return out, duration(out)


def bed(name, prompt, seconds=20):
    """A music / ambience bed from the ElevenLabs sound-generation endpoint -> beds/<name>.wav (cached by name)."""
    os.makedirs(BEDS, exist_ok=True)
    out = os.path.join(BEDS, name + '.wav')
    if os.path.exists(out): return out
    mp3 = os.path.join(BEDS, name + '.mp3')
    body = json.dumps({'text': prompt, 'duration_seconds': float(seconds), 'prompt_influence': 0.5})
    r = _run(['curl', '-sS', '-X', 'POST', 'https://api.elevenlabs.io/v1/sound-generation', '-H', 'xi-api-key: dummy',
              '-H', 'Content-Type: application/json', '--data-binary', body, '-o', mp3, '-w', '%{http_code}', '--max-time', '180'])
    if r.stdout.strip() != '200':
        msg = open(mp3, 'rb').read(300).decode('utf8', 'replace') if os.path.exists(mp3) else ''
        raise RuntimeError(f'sound-generation failed (HTTP {r.stdout.strip()}): {msg}')
    _run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af', 'aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-18:TP=-2', out], check=True)
    json.dump({'name': name, 'prompt': prompt, 'seconds': seconds}, open(os.path.join(BEDS, name + '.json'), 'w'))
    return out


if __name__ == '__main__':
    import argparse
    a = sys.argv[1:]
    if a[:1] == ['--list']:
        for f in sorted(os.listdir(CACHE)) if os.path.isdir(CACHE) else []:
            if f.endswith('.json'):
                j = json.load(open(os.path.join(CACHE, f)))
                print(f'{f[:-5]}  {j["voice"]:8s} {j["model"]:22s} {j["seconds"]:5.2f}s  {j["asked"]}')
        sys.exit()
    if a[:1] == ['--bed']:
        print(bed(a[1], a[2], float(a[3]) if len(a) > 3 else 20)); sys.exit()
    ap = argparse.ArgumentParser()
    ap.add_argument('text'); ap.add_argument('--voice', default='dave'); ap.add_argument('--model', default='eleven_v3')
    ap.add_argument('--tempo', type=float, default=1.0); ap.add_argument('--settings', default=None, help='JSON voice_settings')
    x = ap.parse_args()
    p, d = get(x.text, x.voice, x.model, json.loads(x.settings) if x.settings else None, x.tempo)
    print(p, f'{d:.2f}s')
