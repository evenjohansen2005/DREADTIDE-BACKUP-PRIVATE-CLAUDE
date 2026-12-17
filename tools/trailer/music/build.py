import subprocess,json,re,os,numpy as np
M={ # id: mood, good_for, note
"hype-trap":("hype trap drums","fast-cut skill/loot montages, counters, hype openers","like the 15-skills bed"),
"shanty-stomp":("sea-shanty stomps and claps","pirate-flavoured montages, crew/ship scenes","stomp-clap groove"),
"pirate-fiddle":("pirate fiddle + modern drums","gameplay highlights, combat, sailing","fiddle lead, modern beat"),
"funny-pizzicato":("pizzicato + tuba comedy","deadpan jokes, fails, funny text-on-screen","use under deadpan voice"),
"eerie-musicbox":("eerie music box","creepy lore, mystery, ghost ship","sparse, leave room for voice"),
"horror-drone":("drone + heartbeat","horror build, sea monster reveals, dread","cut to silence before the jump/hit"),
"boss-epic":("epic orchestral rise","boss reveals, boss fights","swell peaks late, align hit to peak"),
"lofi-fishing":("lo-fi chill","fishing, relaxing gameplay, idle clips","low energy, keep very quiet"),
"chiptune-adventure":("8-bit chiptune adventure","pixel-art showcase, retro-feel, exploration","matches the pixel look"),
"suspense-ticking":("suspense ticking","counter climbing, countdowns, will-it-drop","tick drives pacing"),
"fanfare-rare":("triumphant fanfare","rare drop, level-up, win moment","good as short payoff"),
"tycoon-bouncy":("Roblox tycoon bouncy","upgrades, money/progression, beginner tips","upbeat and light"),
"calamity-synth":("dark synth calamity","disasters, storms, apocalyptic events","pairs with screen shake"),
"playful-whistle":("playful whistling","wholesome/funny moments, casual vlog feel","light, friendly"),
"raid-war-drums":("war drums","raid, crew-vs-crew, boss-rush","aggressive, hit hard on beats"),
"ocean-pad":("ambient ocean pad","intro/outro, calm scenes, voice-heavy videos","easy bed under long narration"),
}
def dec(f):
    r=subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","11025","-f","f32le","-"],capture_output=True)
    return np.frombuffer(r.stdout,np.float32)
def bpm(x,sr=11025):
    h=256; n=len(x)//h
    e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)); o=np.maximum(np.diff(e),0); o-=o.mean()
    ac=np.correlate(o,o,"full")[len(o)-1:]; fr=sr/h
    lo,hi=int(fr*60/180),int(fr*60/70); k=lo+np.argmax(ac[lo:hi]); b=60*fr/k
    return round(float(b),1)
lib=[]
for i,(k,(mood,gf,note)) in enumerate(M.items(),1):
    src="raw/%s.mp3"%k; out="%02d-%s.mp3"%(i,k)
    subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-af","afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse","-c:a","libmp3lame","-b:a","192k",out],check=True)
    r=subprocess.run(["ffmpeg","-i",out,"-af","loudnorm=I=-16:print_format=json","-f","null","-"],capture_output=True,text=True).stderr
    j=json.loads(r[r.rindex("{"):]); d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out]))
    lib.append({"id":"%02d-%s"%(i,k),"file":out,"mood":mood,"bpm":bpm(dec(out)),"length":round(d,2),"loudness_lufs":float(j["input_i"]),"true_peak_db":float(j["input_tp"]),"good_for":[g.strip() for g in gf.split(",")],"note":note+"; BPM is an onset estimate (may be half/double); loop = short fades, not sample-perfect"})
json.dump(lib,open("library.json","w"),indent=1)
for l in lib: print(l["id"],l["bpm"],l["length"],l["loudness_lufs"])
# audition
subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","sine=f=1000:d=0.12"]+["-c:a","pcm_s16le","beep.wav"],check=True)
ins=[];fl=[];cc=""
for i,l in enumerate(lib):
    ins+=["-ss","6","-t","1.6","-i",l["file"]]
    fl.append("[%d:a]loudnorm=I=-16,afade=t=out:st=1.4:d=0.2,aresample=44100,aformat=channel_layouts=stereo[a%d]"%(i,i))
ins+=["-i","beep.wav"]
fl.append("[16:a]volume=-8dB,aresample=44100,aformat=channel_layouts=stereo,asplit=16"+"".join("[b%d]"%i for i in range(16)))
fl[-1]=fl[-1]
seq="".join("[a%d][b%d]"%(i,i) for i in range(16))
fl.append(seq+"concat=n=32:v=0:a=1[o]")
subprocess.run(["ffmpeg","-v","error","-y"]+ins+["-filter_complex",";".join(fl),"-map","[o]","audition.mp3"],check=True)
