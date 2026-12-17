# Self-quiz checker: each recalled answer = (question, entry, phrase I believe is in his words in that entry). Usage: python3 -I check.py <OWNER-LOG.md>
import re, sys
log = open(sys.argv[1], encoding='utf-8').read().split('\n')
ent, cur = {}, None
for ln in log:
    m = re.match(r'^#{2,3} (?:Entry )?(\d+)(?:[.\s(]|$)', ln)
    if m: cur = int(m.group(1)); ent.setdefault(cur, [])
    if cur is not None: ent[cur].append(ln)
ent = {k: '\n'.join(v).lower() for k, v in ent.items()}
A = [
(1,71,"made in a short amount of time"),(1,110,"OLD OLD OLD OLD OLD"),(1,119,"doesn't HAVE TO BE AN INCREMENTAL"),(1,91,"meant to be story"),
(2,91,"LOCK IN ON THE FIGHT PAGE"),(2,108,"PLAN THE GAME OUT"),
(3,74,"Tidebreaker (nr 4) was the most memorable"),(3,131,"I cant remember the dojo"),
(4,86,"best you produced so far"),(5,86,"fight V4 is horrible"),
(6,108,"a LOT of good results"),(6,118,"more alive"),(6,123,"dont knock yourself down"),
(7,105,"DO NOT WORK ON PHONE AT ALL"),(8,117,"mostly all bad"),(8,121,"just dont add anything ever"),(9,113,"Stop worrying about roblox"),
(10,113,"the boss is fine for now as the first boss"),(10,105,"so ugly"),(10,112,"dead boring"),
(11,105,"the roll is its own page"),(12,110,"why LOOT there"),(13,114,"Why would sound have a different button than settings"),
(14,112,"so the entire top bar is filled"),(14,113,"the DMG/S plate should stay where it is"),(15,108,"gamemodes or story and more"),
(16,108,"skin tone, eyes, a bit of face shape"),(16,109,"tiny pop up"),(17,111,"YOU LOST / YOU DIED"),(17,122,"death message thing"),(17,124,"Like some art or something"),
(18,111,"JOBS page button to be removed"),(19,105,"Enemies are way too close"),(19,107,"try different distances"),(20,106,"big red arrow"),
(21,97,"OUR CREW is the first to die"),(21,103,"tiny hp bar"),(21,110,"LONGER to the right"),
(22,108,"never really felt as if the regular mobs were attacking us"),(22,124,"What is a drummer gonna to do damage"),
(23,120,"I agree with rare deaths"),(23,118,"rare deaths from the SWARM BEST OF"),(24,122,"The new sea 2? What is that?"),
(25,105,"opus 5.5 on medium mode"),(25,120,"Use as many opus agents as you want"),(26,90,"learn from them"),(26,105,"TAKE WHATS GOOD, DONT BE AFRAID"),
(27,74,"AFK games are real"),(28,74,"Do not plan out updates already"),(29,109,"I am an idea man"),(29,131,"you CANNOT be a yes-man"),
(30,133,"A loop is a never ending stop until I say so"),(31,13,"like 17, very smart"),(32,13,"We sell re-rolls"),(32,74,"We need to make robux to survive"),(32,77,"EXCESSIVE LARGE AMOUNT OF MONEY"),
(33,94,"losing later one"),(33,70,"bank out"),(34,78,"WHY WOULD FISHING BE THE CORE LOOP GAMEPLAY"),(34,79,"INCREDIBLY STUPID DUMB LOW RATE"),
(35,32,"wanted poster is ass"),(35,272,"WHY DO YOU KEEP RECOMMDING IT"),(36,268,"you gotta see the potential in stuff"),(37,271,"green burn"),(38,271,"dont yes-man me"),
(39,267,"not MONSTERS, but like humans"),(40,275,"Armory as a sub-page is nice"),(41,275,"Whetstone can be something on the armory page"),(42,275,"if you reroll you cant get worse"),
(43,275,"you ask tons of dumb stuff"),(44,276,"I picked your pick on everything except"),(45,269,"I agree with weapon and ultimate"),(46,276,"2d pixel Zoro"),
(47,278,"I like the Tide the most as a look"),(48,277,"How am I supposed to pick from 2 photos"),(49,280,"Leaderboards is basically perfect"),
(50,280,"Store is still not polished at all"),(50,280,"check your pixel count"),(51,280,"start a fight on him"),(52,281,"where its all ONE game"),
(53,282,"buy fruit rerolls, and crew rerolls, and gems"),(54,282,"What is even the currency for the game"),(55,284,"Do as you want, after you have ran SEVERAL RUNS"),
(56,284,"is luck only for chest"),(57,287,"x2 gives exactly x2"),(58,68,"limit to how strong weapons they can get"),(59,284,"forge equipment/weapons"),
(60,284,"SO SO SO SO SO MANY enemies"),(61,284,"im the idea man, you are the planner and executor"),(62,285,"Its the most popular game doing what we're doing right now"),
(63,296,"How does the anime pixel legends make it work"),(64,287,"DONT GIVE U WEAPONS AT ALL"),(65,288,"Pass gives no weapons"),(66,288,"coins x hourly gain"),
(67,292,"4-5 days for a legendary"),(68,292,"How long are they playing"),(69,292,"Did you not think at all"),(70,290,"What models are you using"),(70,291,"YOU need great context"),
(71,296,"We used 80% of weekly of ULTRA PLAN"),(72,293,"the others arent BIG SIZE"),(73,294,"its swapped to some sloppy low quality"),(74,289,"why is it so slow"),
(75,286,"it feels like choppy just looking at it"),(76,295,"Estimate on money earnt, REALISTIC"),(77,296,"We're only 25% of the way really"),
(78,297,"you finish for tonight"),(78,298,"uncapped learning loop"),(79,298,"Doesnt compacting fix this"),(80,270,"dont make more tiktok content right now"),
(81,266,"if u land on mythical it should feel like, almost the next tier"),(82,266,"figure out why you did so good before"),(82,297,"go out of the box"),
(83,274,"Do you see how it makes you want to possibly buy it"),(84,266,"MONETIZATION IS INCREDIBLY IMPORTANT"),(84,275,"We have to monetize ALOT"),
(85,279,"are they draining my usage"),(86,296,"I am losing hope in this game im not going to lie")]
miss = []
for q, e, ph in A:
    if ph.lower() not in ent.get(e, ''):
        where = [k for k, t in ent.items() if ph.lower() in t]
        miss.append((q, e, ph, where[:5]))
print('answers', len(A), 'questions', len(set(a[0] for a in A)), 'hits', len(A) - len(miss), 'misses', len(miss))
for m in miss: print('MISS q%d: entry %d "%s" -> found in entries %s' % m)
