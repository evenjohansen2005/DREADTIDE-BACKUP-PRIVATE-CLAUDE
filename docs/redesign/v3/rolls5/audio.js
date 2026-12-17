  // ---- sound. Recorded effects and music (ElevenLabs; cut and levelled by sfx_make.py), played through WebAudio so they can be layered, pitched and ducked.
  // In Roblox: one Sound per cue with Volume and PlaybackSpeed, the music and the hum as looped Sounds, the ducking as a tween on a SoundGroup's Volume.
  auInit() {                       // runs when the page opens, so every sound is loaded before the first roll; a browser only lets a click START audio, so each click calls it again to wake it
    if (this.au) { if (this.au.state === 'suspended') this.au.resume(); return; }
    if (this.auOff || this.props.sound === false) return;
    var AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC || typeof fetch === 'undefined' || !this.A.sfx) { this.auOff = true; return; }
    var ac = new AC(), self = this, out = ac.createGain(), clip = ac.createWaveShaper(), names = Object.keys(this.A.sfx), curve = new Float32Array(1025);
    for (var i = 0; i < 1025; i++) { var x = (i - 512) / 512; curve[i] = Math.tanh(x * 1.4) / Math.tanh(1.4); }
    // no compressor: the browser's one adds make-up gain, which made every quiet sound loud. A plain gain, and a soft clip only for the moment many layers land on one frame.
    out.gain.value = 0.7; clip.curve = curve; clip.oversample = '2x'; out.connect(clip); clip.connect(ac.destination);
    this.au = ac; this.auBuf = {}; this.auLoops = {};
    this.auFx = ac.createGain(); this.auFx.gain.value = 0.85; this.auFx.connect(out);
    this.auBed = ac.createGain(); this.auBed.gain.value = 1; this.auBed.connect(out);
    this.auDbg = { want: names.length, got: 0, err: null, played: 0, peak: 0, now: 0 }; try { window.__rollsAudio = this.auDbg; } catch (e) {}
    this.auAn = ac.createAnalyser(); this.auAn.fftSize = 2048; clip.connect(this.auAn); this.auArr = new Float32Array(2048);      // a meter on what really leaves the page: I cannot hear it, so I measure it
    names.forEach(function (k) {
      fetch(self.A.sfx[k]).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b, ok, no); }); })
        .then(function (buf) { self.auBuf[k] = buf; self.auDbg.got++; if (k === 'music' && self.stage !== 'hush' && self.musicBackAt < 0) self.loop('music', self.MUSIC, 1, 2.5); })
        .catch(function (e) { self.auDbg.err = k + ': ' + e; });
    });
  }
  auMeter() { var d = this.auDbg, a = this.auArr, pk = 0; this.auAn.getFloatTimeDomainData(a); for (var i = 0; i < a.length; i++) { var v = a[i] < 0 ? -a[i] : a[i]; if (v > pk) pk = v; } d.now = pk; if (pk > d.peak) d.peak = pk; d.state = this.au.state; d.stage = this.stage; }
  snd(k, vol, rate, delay) {       // one shot: which sound, how loud, how fast (speed is also pitch), seconds from now
    if (!this.A.sfx || !this.A.sfx[k]) return;                    // an element with no sound of its own is simply silent
    if (this.cues.length < 900) this.cues.push([Math.round(this.clock + (delay || 0) * 1000), k]);
    var ac = this.au, buf = ac && this.auBuf[k]; if (!buf) return;
    if (ac.state === 'suspended') ac.resume();
    var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.playbackRate.value = rate || 1; g.gain.value = vol === undefined ? 1 : vol;
    s.connect(g); g.connect(this.auFx); s.start(ac.currentTime + (delay || 0)); this.auDbg.played++;
  }
  loop(k, vol, rate, fade) {       // a bed (the music, the hum of the climb): starts it, or glides its volume and speed
    var ac = this.au, buf = ac && this.auBuf[k]; if (!buf) return;
    var L = this.auLoops[k], t = ac.currentTime;
    if (!L) { if (!(vol > 0)) return; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0.0001; s.connect(g); g.connect(this.auBed); s.start(); L = this.auLoops[k] = { s: s, g: g }; }
    L.g.gain.cancelScheduledValues(t); L.g.gain.setTargetAtTime(Math.max(0.0001, vol), t, Math.max(0.01, (fade === undefined ? 0.15 : fade) / 3));
    L.s.playbackRate.cancelScheduledValues(t); L.s.playbackRate.setTargetAtTime(rate || 1, t, 0.08);
  }
