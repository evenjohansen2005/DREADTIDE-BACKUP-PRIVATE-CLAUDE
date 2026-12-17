# Brief 077 (PLAN ONLY, not started): sound for the fight page, ElevenLabs
Owner (entry 113): "When you are making the sounds with elevenlabs, make sure to go as incredible as you can, sounds are important for immersivity, and dopamine, and reminder to think of volume levels." Only HE judges sound. Starts after the pacing, defeat and effects rounds, because sounds are cut to the final timings.
Key handling: the ElevenLabs key is a network secret for api.elevenlabs.io, injected by the proxy (header value placeholder `proxy-injected`); never read, print or store a key.
## The list (about 34 sounds, 3 takes each for the frequent ones; pick by ear is his, so I pick by measurement and he replaces)
Layer A, bed (loops): dusk sea + ship creak; storm bed stage 2; storm bed stage 3; one short music loop for waves and one for the boss (optional, his call).
Layer B, our basic actions (very frequent, short, soft): captain dash whoosh; cutlass hit x3; crew gun shot x2; crew bomb lob + small blast; heal chime; dodge swish; crit sting.
Layer C, enemies: tell (a short rising scrape); sprint steps; melee hit on us x3; flintlock aim click + shot; bomb fuse + blast; chain whip; enemy death x3; our man knocked down.
Layer D, skills (the payoffs, loudest of the ordinary fight): band sweep (the breather: a low whoosh + rising tone); one signature sound per card (4); ultimate (longer, layered).
Layer E, boss: landing thud; anchor swing; anchor impact; chain throw + yank; slam charge + impact; reach drag (sparks along the deck); stage roar x2; thunder x2; death cut + pieces; over-the-rail splash.
Layer F, frame: button press; card ready ping; wave cleared; level up; defeat sting; tally ticks; hop back in.
## Volume plan (measured, not by feel)
- Every file loudness-normalised to the same integrated level first (-18 LUFS), peaks under -1 dBTP, trimmed to zero-crossings, 10 ms fades.
- Then per-layer gain (relative): bed -16 dB; our basics -10; enemies -9; frame -12; skills -4; boss hits -3; boss slam / ultimate / death 0 (the loudest things in the game); music -20.
- Master default 70%. A limiter on the master bus so no sum clips.
- Ducking: the bed and music drop 6 dB for 400 ms under any skill or boss sound; basics drop 4 dB while a skill plays.
- Voice limit: at most 6 one-shots at once; the same sound may not restart within 60 ms; frequent sounds rotate through their 3 takes with pitch varied +-5% and gain +-1.5 dB so nothing machine-guns.
- At 2x speed: basics and enemy sounds are thinned (every second one plays), skills and boss always play.
- Nothing plays before the first click on the page (browser rule); the SOUND button and the three sliders in SETTINGS control it.
## Check before he hears it
A script renders 60 s of a real fight's event log through the mixer offline and prints: integrated loudness, true peak, the loudest 5 moments and what caused them, the busiest second (voices). Then it goes to him; his ear decides.
