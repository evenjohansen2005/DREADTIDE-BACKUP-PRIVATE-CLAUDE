import json,subprocess,sys,concurrent.futures as cf
T=[
("hype-trap","Instrumental hype trap drums, 120 bpm, punchy 808 kick, rolling hi-hats, snare claps, minimal bass, loopable, no vocals"),
("shanty-stomp","Instrumental sea shanty beat, stomps and hand claps, driving foot-stomp rhythm, 110 bpm, wooden percussion, no vocals, no melody lyrics"),
("pirate-fiddle","Instrumental pirate fiddle melody over modern punchy drums and bass, 125 bpm, energetic, original tune, no vocals"),
("funny-pizzicato","Instrumental comedic deadpan music, bouncy pizzicato strings and a tuba, sneaky quirky, 100 bpm, no vocals"),
("eerie-musicbox","Instrumental eerie creepy music box melody, slow, detuned, with faint low pad, unsettling, no vocals"),
("horror-drone","Instrumental deep dark drone with slow heartbeat thump building tension, horror, sub bass, no vocals"),
("boss-epic","Instrumental epic orchestral rise for a boss fight, low brass, taiko drums, strings swelling, cinematic, no vocals"),
("lofi-fishing","Instrumental lo-fi chill hip hop beat, relaxed, warm keys, vinyl crackle, soft drums, 80 bpm, no vocals"),
("chiptune-adventure","Instrumental 8-bit chiptune adventure music, upbeat square wave melody, pixel game, 140 bpm, no vocals"),
("suspense-ticking","Instrumental suspense music with ticking clock percussion, rising tension, pulsing, counting up feel, no vocals"),
("fanfare-rare","Instrumental triumphant fanfare, brass and cymbals, victory reward jingle feel, bright, no vocals"),
("tycoon-bouncy","Instrumental bouncy upbeat Roblox tycoon game music, playful marimba and synth bass, cheerful, 118 bpm, no vocals"),
("calamity-synth","Instrumental dark synth calamity music, ominous detuned saw pads, pulsing bass, apocalyptic, no vocals"),
("playful-whistle","Instrumental playful whistling melody with ukulele and light percussion, cheerful, carefree, no vocals"),
("raid-war-drums","Instrumental war drums for a raid, massive tribal drums, aggressive rolling toms, 130 bpm, no melody, no vocals"),
("ocean-pad","Instrumental ambient ocean pad, soft evolving synth pad with gentle waves, calm, spacious, no vocals"),
]
import os,time
def go(a):
    n,p=a
    if os.path.exists(n+".mp3") and os.path.getsize(n+".mp3")>5000: return n,"skip"
    d=json.dumps({"prompt":p,"music_length_ms":20000})
    for _ in range(8):
      r=subprocess.run(["curl","-s","-m","300","-o",n+".mp3","-w","%{http_code}","-X","POST","https://api.elevenlabs.io/v1/music","-H","xi-api-key: dummy","-H","Content-Type: application/json","-d",d],capture_output=True,text=True)
      if r.stdout=="200": break
      time.sleep(10)
    return n,r.stdout
with cf.ThreadPoolExecutor(2) as ex:
    for n,c in ex.map(go,T): print(n,c,flush=True)
