# Video study pipeline (brief 311-V, 2026-12-17). Re-run in 3 lines:

    pip install --user yt-dlp faster-whisper scenedetect opencv-python-headless numpy   # ffmpeg must be at /usr/bin/ffmpeg
    python3 -I tools/research/video/fetch.py list https://www.tiktok.com/@CREATOR 40 > list.jsonl   # views per video; pick hits AND flops of the same creator
    python3 -I tools/research/video/fetch.py get urls.txt DL && python3 -I tools/research/video/analyse.py DL OUT   # then LOOK at OUT/*_sheet.jpg

What works (tested 2026-12-17, no login):
- TikTok: creator pages (`list`) give views/likes/duration for the newest ~40 posts; single video URLs download (`get`). Tag and discover pages return NOTHING without a login. Find creators with a web search restricted to tiktok.com, then list them.
- YouTube: `search` (ytsearch) and metadata work. Video downloads hit "Sign in to confirm you're not a bot" after ~6 files from this cloud IP, and subtitles hit HTTP 429 after ~3. Do not try to get around it (no cookies, no client tricks). Auto-captions (`--skip-download --write-auto-subs --sub-langs en-orig`) are the cheapest way to "watch" a long playthrough: fetch them FIRST, one every 20+ s.
- Download at <=576p (`fetch.py` does): 1080p HEVC took ~2 min per video to decode on a busy 4-core box; 576p is ~4x faster and enough to read text.
- `python3 -I` hides user site-packages; analyse.py adds them back. faster-whisper's own audio decoder breaks with PyAV 19 ('metadata_errors'); analyse.py decodes with ffmpeg instead.

Outputs per video (OUT/<id>.json): metadata, cuts (PySceneDetect ContentDetector 27), cuts in 0-3 s, cuts per 10 s, LUFS + loudness curve, whisper words with times (words in 0-3 s, first word time, words/s), the platform's own subtitles as text, frames 0-3 s every 0.25 s then every 2 s, and a 0-3 s contact sheet. Music is NOT detected automatically: judge it by ear or from the sheet/metadata (`track`).
Caveats: ContentDetector misses soft cuts and zoom-punches and counts big flashes as cuts; whisper "base" mishears game names; YouTube view counts and TikTok counts are not comparable (different audiences and counting).
