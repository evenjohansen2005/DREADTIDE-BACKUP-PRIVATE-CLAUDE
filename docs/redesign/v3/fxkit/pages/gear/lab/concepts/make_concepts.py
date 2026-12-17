# Rough concept stills for the GEAR page (8 concepts). Stand-in figures only: NOT final art.
# Run: python3 make_concepts.py [path-to-Jersey25-Regular.ttf]   -> c1..c8 .png (1280x720) + concepts.png
# Art is drawn on a 320x180 grid and scaled x4 (hard pixels, 4 px art grid). Text is drawn after scaling, never under 24 px.
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/856526756403/scratchpad/font/Jersey25.ttf'
W, H, S = 320, 180, 4
OUT = (24, 16, 20)
RAR = dict(common=(154,160,166), uncommon=(79,194,90), rare=(61,139,255), epic=(162,91,255),
           legendary=(255,201,60), mythical=(255,77,125), secret=(255,255,255))
SKIN = (236,178,128); CREAM = (255,240,200); WOOD = (122,78,46); WOOD2 = (96,60,36); WOOD3 = (150,100,60)
def font(sz): return ImageFont.truetype(FONT, sz)

def fig(u=2, hat='bandana', hatc=(190,60,50), coat='vest', coatc=(70,110,120), boots='plain', bootc=(70,46,30),
        weapon=None, wc=(200,205,215), stance='idle', aura=None, trinket=None, flip=False, ghost=None):
    """A stand-in pirate on a transparent layer. Feet centre at (24u, 50u)."""
    im = Image.new('RGBA', (48*u, 52*u), (0,0,0,0)); d = ImageDraw.Draw(im)
    ox, oy = 24*u, 50*u
    def P(pts): return [(ox+x*u, oy+y*u) for x, y in pts]
    parts = []
    def R(x0,y0,x1,y1,c): parts.append(('r',(x0,y0,x1,y1),c))
    def G(pts,c): parts.append(('p',pts,c))
    if aura:
        a1, a2 = aura
        d.ellipse([ox-13*u, oy-40*u, ox+13*u, oy+1*u], fill=a1+(255,))
        for i,h in zip(range(-2,3),(6,11,8,12,5)):
            d.polygon(P([(i*5-4,-30),(i*5+4,-30),(i*5+(i%2)*2-1,-40-h)]), fill=a1+(255,))
        d.ellipse([ox-9*u, oy-34*u, ox+9*u, oy-2*u], fill=a2+(255,))
    ready = stance == 'ready'
    if trinket == 'banner':
        R(-12,-34,-8,-10,(60,40,30)); G([(-22,-33),(-12,-33),(-12,-22),(-22,-25),(-18,-28)], RAR['epic'])
    L = [(-8,-4),(3,7)] if ready else [(-5,-1),(1,5)]
    for a,b in L:
        R(a,-12,b,-4,(52,56,80))
        if boots == 'heavy':
            R(a-1,-7,b+1,0,bootc); R(a-2,-9,b+2,-6,tuple(min(255,c+50) for c in bootc)); R(b,-2,b+3,0,bootc)
        else:
            R(a-1,-4,b+1,0,bootc)
    if coat == 'long':
        R(-8,-15,-2,-4,coatc); R(2,-15,8,-4,coatc)
    R(-6,-24,6,-12,coatc)
    if coat == 'long': R(-7,-25,7,-22,tuple(min(255,c+60) for c in coatc)); R(-1,-22,1,-12,tuple(max(0,c-40) for c in coatc))
    if coat == 'plate': R(-11,-26,-5,-21,(170,175,190)); R(5,-26,11,-21,(170,175,190)); R(-4,-21,4,-16,(200,205,215))
    R(-6,-14,6,-12,(40,28,24)); R(-1,-15,2,-11,RAR['legendary'] if trinket=='buckle' else (150,150,150))
    if ready:
        R(-10,-22,-6,-15,coatc); R(-10,-15,-7,-12,SKIN); R(6,-25,13,-21,coatc); R(13,-26,16,-21,SKIN)
    else:
        R(-9,-23,-6,-14,coatc); R(-9,-14,-6,-11,SKIN); R(6,-23,9,-14,coatc); R(6,-14,9,-11,SKIN)
    R(-5,-34,5,-24,SKIN); R(-6,-34,-3,-27,(60,36,28)); R(-5,-35,5,-32,(60,36,28))
    R(0,-30,1,-28,OUT); R(3,-30,4,-28,OUT)
    if hat == 'bandana': R(-5,-36,5,-32,hatc); R(-9,-34,-5,-31,hatc)
    if hat == 'tricorn':
        R(-5,-40,5,-35,hatc); R(-10,-36,10,-33,hatc); R(-5,-36,5,-35,RAR['legendary'])
        G([(-3,-40),(-13,-48),(-15,-42),(-6,-37)], (240,240,230))
    if hat == 'horned':
        R(-6,-38,6,-31,hatc); G([(-6,-37),(-13,-47),(-3,-38)], CREAM); G([(6,-37),(13,-47),(3,-38)], CREAM); R(-1,-38,1,-31,RAR['legendary'])
    if weapon:
        hx, hy = (15,-24) if ready else (8,-12)
        if weapon == 'cutlass':
            tip = (hx+8,hy-20) if ready else (hx+10,hy+8)
            G([(hx-1,hy),(hx+1,hy-1),(tip[0]+1,tip[1]),(tip[0]-1,tip[1]+2)], wc); R(hx-2,hy-1,hx+2,hy+1,(120,90,40))
        if weapon == 'great':
            tip = (hx+10,hy-28) if ready else (hx+14,hy+10)
            G([(hx-2,hy),(hx+2,hy-2),(tip[0]+3,tip[1]+2),(tip[0],tip[1]-3),(tip[0]-4,tip[1]+4)], wc); R(hx-3,hy-2,hx+3,hy+2,RAR['legendary'])
    for k,g,c in parts:
        if k == 'r':
            x0,y0,x1,y1 = g; d.rectangle([ox+x0*u-1, oy+y0*u-1, ox+x1*u, oy+y1*u], fill=OUT+(255,))
    for k,g,c in parts:
        if k == 'r':
            x0,y0,x1,y1 = g; d.rectangle([ox+x0*u, oy+y0*u, ox+x1*u-1, oy+y1*u-1], fill=tuple(c)+(255,))
        else:
            d.polygon(P(g), fill=tuple(c)+(255,), outline=OUT+(255,))
    if flip: im = ImageOps.mirror(im)
    if ghost:
        px = im.load()
        for y in range(im.size[1]):
            for x in range(im.size[0]):
                r,g,b,a = px[x,y]
                if a: px[x,y] = ((r+ghost[0])//2, (g+ghost[1])//2, (b+ghost[2])//2, 255)
    return im
def put(base, layer, cx, by, u):
    base.alpha_composite(layer, (cx-24*u, by-50*u))

def planks(d, x0,y0,x1,y1, c1=WOOD, c2=WOOD2, step=10, vert=False):
    d.rectangle([x0,y0,x1,y1], fill=c1)
    if vert:
        for x in range(x0, x1, step): d.line([x,y0,x,y1], fill=c2)
    else:
        for y in range(y0, y1, step): d.line([x0,y,x1,y], fill=c2)
def sea_window(d, x0,y0,x1,y1, sky=(250,170,90), sea=(40,120,140)):
    d.rectangle([x0-2,y0-2,x1+2,y1+2], fill=(60,38,24)); d.rectangle([x0,y0,x1,y1], fill=sky)
    m = (y0+y1)//2+4; d.rectangle([x0,m,x1,y1], fill=sea)
    for x in range(x0+2, x1-3, 7): d.line([x,m+3+(x%3),x+3,m+3+(x%3)], fill=(150,210,210))
    d.ellipse([x0+6,y0+3,x0+18,y0+15], fill=(255,230,170))
    d.line([(x0+x1)//2,y0,(x0+x1)//2,y1], fill=(60,38,24)); d.line([x0,(y0+y1)//2,x1,(y0+y1)//2], fill=(60,38,24))
def chest(d, x, y, rar=None, open_=False, w=30):
    d.rectangle([x-1,y-13,x+w,y], fill=OUT); d.rectangle([x,y-12,x+w-1,y-1], fill=(110,66,34))
    d.rectangle([x,y-8,x+w-1,y-7], fill=(190,150,60)); d.rectangle([x+w//2-2,y-9,x+w//2+1,y-5], fill=(230,190,80))
    if open_:
        d.polygon([(x,y-13),(x+w-1,y-13),(x+w+4,y-26),(x+5,y-26)], fill=(84,50,28), outline=OUT)
        if rar: d.polygon([(x+4,y-13),(x+w-5,y-13),(x+w+6,y-60),(x-8,y-60)], fill=tuple((c+255)//2 for c in RAR[rar]))
    else:
        d.rectangle([x-1,y-19,x+w,y-12], fill=OUT); d.rectangle([x,y-18,x+w-1,y-13], fill=(140,88,44))
def item_hat(d, x, y, rar, big=1):
    c = RAR[rar]; b = big
    d.rectangle([x-9*b-1,y-3*b-1,x+9*b,y], fill=OUT); d.rectangle([x-9*b,y-3*b,x+9*b-1,y-1], fill=c)
    d.rectangle([x-5*b-1,y-9*b-1,x+5*b,y-3*b], fill=OUT); d.rectangle([x-5*b,y-9*b,x+5*b-1,y-3*b-1], fill=tuple(max(0,k-40) for k in c))
def arrow(d, x, y, n=1, up=True, s=1):
    for i in range(n):
        yy = y - i*7*s if up else y + i*5*s
        if up:
            d.polygon([(x,yy-7*s),(x+7*s,yy),(x+3*s,yy),(x+3*s,yy+5*s),(x-3*s,yy+5*s),(x-3*s,yy),(x-7*s,yy)], fill=CREAM, outline=OUT)
        else:
            d.polygon([(x,yy+5),(x+4,yy),(x-4,yy)], fill=(90,70,60), outline=OUT)
def token(d, x, y, kind):
    """Stat token: shape tells the stat (never colour). fist=MIGHT, heart=GUTS, boot=SPEED, burst=CRIT."""
    d.ellipse([x-8,y-8,x+8,y+8], fill=OUT); d.ellipse([x-7,y-7,x+7,y+7], fill=(70,44,30))
    c = CREAM
    if kind == 'fist': d.rectangle([x-4,y-3,x+3,y+3], fill=c); d.rectangle([x-4,y-5,x+3,y-4], fill=c); d.rectangle([x+3,y-1,x+5,y+2], fill=c); [d.line([x-3+i*2,y-5,x-3+i*2,y-2], fill=OUT) for i in range(1,4)]
    if kind == 'heart': d.polygon([(x-5,y-2),(x-3,y-5),(x,y-2),(x+3,y-5),(x+5,y-2),(x,y+5)], fill=c)
    if kind == 'boot': d.rectangle([x-3,y-5,x,y+3], fill=c); d.rectangle([x-3,y+1,x+5,y+4], fill=c); d.line([x-6,y-3,x-4,y-3], fill=c); d.line([x-6,y,x-4,y], fill=c)
    if kind == 'burst': d.polygon([(x,y-6),(x+2,y-2),(x+6,y),(x+2,y+2),(x,y+6),(x-2,y+2),(x-6,y),(x-2,y-2)], fill=c)
def statrow(d, x, y, ups, vertical=True, gap=20):
    for i,(k,n) in enumerate(zip(('fist','heart','boot','burst'), ups)):
        tx, ty = (x, y+i*gap) if vertical else (x+i*gap*2, y)
        token(d, tx, ty, k)
        if n > 0: arrow(d, tx+16, ty+3, n)
        elif n < 0: arrow(d, tx+16, ty-2, 1, up=False)
def lantern(d, x, y):
    d.line([x,y-10,x,y], fill=OUT); d.rectangle([x-4,y,x+4,y+9], fill=OUT); d.rectangle([x-3,y+1,x+3,y+8], fill=(255,200,90)); d.rectangle([x-1,y+3,x+1,y+6], fill=(255,245,200))
def sparks(d, x, y, n=14, r=26, col=(255,220,120), seed=1):
    rnd = random.Random(seed)
    for _ in range(n):
        a = rnd.uniform(-math.pi, 0); q = rnd.uniform(6, r); px, py = int(x+math.cos(a)*q), int(y+math.sin(a)*q)
        d.rectangle([px,py,px+1,py+1], fill=col)
def finish(im, name, labels, title):
    big = im.convert('RGB').resize((W*S, H*S), Image.NEAREST); d = ImageDraw.Draw(big); d.fontmode = '1'
    d.text((24, 12), title, font=font(44), fill=CREAM, stroke_width=4, stroke_fill=OUT)
    for x, y, t, sz in labels:
        d.text((x, y), t, font=font(sz), fill=CREAM, stroke_width=3, stroke_fill=OUT)
    big.save(os.path.join(HERE, name)); return big
def new(): 
    im = Image.new('RGBA', (W, H), (0,0,0,255)); return im, ImageDraw.Draw(im)

OLD = dict(hat='bandana', coat='vest', boots='plain', weapon='cutlass')
NEWK = dict(hat='tricorn', hatc=(40,60,110), coat='long', coatc=(40,60,110), boots='heavy', weapon='cutlass')
TOP = dict(hat='horned', hatc=(60,50,70), coat='plate', coatc=(90,40,50), boots='heavy', bootc=(90,40,50), weapon='great', wc=(255,230,150), trinket='banner')
FIRE = ((255,120,30),(255,200,80))

def c1():  # THE CAPTAIN'S CABIN
    im, d = new(); planks(d,0,0,W,118,(108,68,40),(86,52,32),12); planks(d,0,118,W,H,(140,92,54),(110,70,42),9)
    for x in (40,118,196): sea_window(d,x,22,x+58,66)
    d.ellipse([110,128,210,172], fill=(120,40,44)); d.ellipse([118,132,202,168], fill=(150,60,56))
    lantern(d,150,0); lantern(d,290,0)
    chest(d,14,160,'rare',True); chest(d,26,128); chest(d,52,176)
    item_hat(d,30,96,'rare',1)
    put(im, fig(2, stance='ready', hat='tricorn', hatc=(40,60,110), coat='vest', weapon='cutlass'), 160, 166, 2)
    d.rectangle([268,60,272,160], fill=(70,44,30)); d.rectangle([256,158,284,162], fill=(70,44,30))  # mannequin stand
    put(im, fig(1, **OLD, ghost=(150,120,90)), 270, 150, 1)
    statrow(d, 232, 78, (2,0,1,0))
    d.rectangle([286,118,316,150], fill=(60,40,40)); d.rectangle([290,124,312,146], fill=(255,140,50)); sparks(d,301,124,8,14)  # stove = forge corner
    d.rectangle([84,170,104,176], fill=(40,26,20))  # trapdoor to the hold
    return finish(im, 'c1_cabin.png', [(40,300,'NEW! tap the chest',28),(1010,200,'WORN',28),(1090,606,'TEMPER',28),(300,640,'the rest drops to THE HOLD',26)], '1  THE CAPTAIN\'S CABIN')
def c2():  # THE MIRROR
    im, d = new(); planks(d,0,0,W,124,(70,50,60),(54,38,48),14,True); planks(d,0,124,W,H,(120,80,50),(96,62,40),8)
    d.rectangle([168,10,300,150], fill=OUT); d.rectangle([172,14,296,146], fill=(214,170,70)); d.rectangle([178,20,290,140], fill=(120,190,190))
    d.polygon([(178,60),(218,20),(238,20),(178,80)], fill=(160,220,215)); d.polygon([(250,140),(290,100),(290,120),(270,140)], fill=(160,220,215))
    d.ellipse([224,2,244,22], fill=(214,170,70), outline=OUT); d.ellipse([230,8,238,16], fill=RAR['legendary'])
    put(im, fig(2, **OLD, flip=False), 96, 170, 2)
    put(im, fig(2, **TOP, stance='ready', aura=FIRE, flip=True, ghost=(150,215,210)), 232, 142, 2)
    for i,r in enumerate(('legendary','epic','rare')): 
        d.line([150,30+i*34,162,30+i*34], fill=OUT); item_hat(d,156,46+i*34,r,1)
    statrow(d, 22, 50, (3,2,0,1))
    lantern(d,120,0)
    return finish(im, 'c2_mirror.png', [(740,600,'THE MIRROR SHOWS YOU IN IT',30),(40,650,'tap the mirror: step through',28),(560,84,'best 3',26)], '2  THE MIRROR')
def c3():  # THE ARMOURY WALL
    im, d = new(); planks(d,0,0,W,130,(92,84,92),(74,66,76),16,True); planks(d,0,130,W,H,(110,76,50),(90,60,40),8)
    rnd = random.Random(4); rs = list(RAR)[:6]
    d.polygon([(228,0),(248,0),(262,128),(214,128)], fill=(124,116,116))
    for r in range(4):
        for c in range(9):
            x, y = 96+c*24, 34+r*26
            d.rectangle([x-9,y-12,x+9,y+8], fill=(60,54,64))
            if rnd.random() < .55: item_hat(d,x,y+4,rs[min(5,int(rnd.random()**1.6*6))],1) if r%2==0 else d.rectangle([x-5,y-9,x+5,y+5], fill=RAR[rs[min(5,int(rnd.random()**1.6*6))]], outline=OUT)
            else: d.rectangle([x-5,y-8,x+5,y+4], fill=(44,40,50))
    d.ellipse([20,150,84,172], fill=(60,40,30)); d.ellipse([24,152,80,168], fill=(150,110,60))
    put(im, fig(2, **NEWK, stance='ready'), 52, 164, 2)
    statrow(d, 100, 150, (1,1,0,0), vertical=False, gap=14)
    return finish(im, 'c3_wall.png', [(860,20,'61 / 169 FOUND',32),(400,650,'tap a peg: it flies on',28)], '3  THE ARMOURY WALL')
def c4():  # THE FORGE
    im, d = new(); d.rectangle([0,0,W,H], fill=(44,30,34)); planks(d,0,128,W,H,(70,50,44),(54,38,34),8)
    d.rectangle([0,40,70,128], fill=(60,44,44)); d.rectangle([10,70,60,128], fill=(255,120,40)); d.rectangle([18,86,52,128], fill=(255,210,110)); d.polygon([(0,40),(70,40),(56,10),(14,10)], fill=(52,38,40))
    d.polygon([(120,118),(200,118),(190,128),(176,128),(176,144),(190,152),(130,152),(144,144),(144,128),(130,128)], fill=(90,92,104), outline=OUT)
    item_hat(d,160,117,'epic',2); sparks(d,160,104,40,46,(255,230,140),3); sparks(d,160,104,16,30,(255,255,255),5)
    d.ellipse([130,74,190,130], outline=CREAM); d.arc([130,74,190,130], 250, 290, fill=(255,150,40), width=3)
    put(im, fig(2, hat='bandana', hatc=(80,80,90), coat='plate', coatc=(110,70,50), stance='ready', weapon='great', wc=(120,120,130), flip=True), 228, 160, 2)
    put(im, fig(1, **NEWK), 290, 160, 1)
    for i in range(5): d.rectangle([128+i*14,160,138+i*14,170], fill=(255,170,60) if i<3 else (70,60,60), outline=OUT)
    lantern(d,300,0)
    return finish(im, 'c4_forge.png', [(790,636,'3 of 5 notches',28),(60,560,'hit on the glow: MASTER STRIKE',28)], '4  THE FORGE')
def c5():  # TWO OF YOU
    im, d = new(); d.rectangle([0,0,W,100], fill=(250,180,110)); d.rectangle([0,100,W,124], fill=(46,128,146)); planks(d,0,124,W,H,(150,104,62),(120,80,48),8)
    d.ellipse([230,30,270,70], fill=(255,236,180))
    for x in range(0,W,24): d.rectangle([x,108,x+3,124], fill=(96,60,36))
    d.line([0,110,W,110], fill=(96,60,36))
    for cx, kit, dmg, r in ((84,OLD,1,None),(236,TOP,3,'legendary')):
        put(im, fig(2, **kit, stance='ready', aura=FIRE if dmg>1 else None), cx-22, 168, 2)
        x = cx+34; lean = dmg*3
        d.polygon([(x,168),(x+4,168),(x+4+lean,120),(x+lean,120)], fill=(120,84,50), outline=OUT)
        d.ellipse([x-8+lean,100,x+12+lean,122], fill=(220,190,120), outline=OUT); d.rectangle([x-10+lean//2,128,x+14+lean//2,134], fill=(120,84,50), outline=OUT)
        for i in range(dmg*4): sparks(d, x+2+lean, 118, 3+dmg*4, 10+dmg*10, (255,240,180), cx+i)
        arrow(d, x+4, 84, dmg, s=1 if dmg==1 else 2)
    d.rectangle([158,96,162,150], fill=(60,40,30))
    item_hat(d,160,94,'legendary',1)
    return finish(im, 'c5_twoyou.png', [(150,130,'WORN',32),(740,130,'NEW',32),(300,664,'no numbers: watch who hits harder',28)], '5  TWO OF YOU')
def c6():  # THE WANTED POSTER
    im, d = new(); planks(d,0,0,W,132,(96,70,52),(78,56,42),12); planks(d,0,132,W,H,(128,90,56),(104,70,44),8)
    d.rectangle([150,8,286,160], fill=OUT); d.rectangle([152,10,284,158], fill=(232,214,170))
    d.rectangle([164,36,272,118], fill=(190,160,120))
    put(im, fig(2, **TOP, aura=None), 218, 138, 2); d.rectangle([152,119,284,158], fill=(232,214,170))
    for i in range(5): d.polygon([(176+i*20,126),(180+i*20,136),(190+i*20,136),(182+i*20,142),(185+i*20,152),(176+i*20,146),(167+i*20,152),(170+i*20,142),(162+i*20,136),(172+i*20,136)], fill=OUT if i<4 else (200,180,140))
    for i,(x,y) in enumerate(((20,20),(64,26),(20,76),(66,82))): 
        d.rectangle([x,y,x+36,y+46], fill=(214,196,150), outline=OUT); put(im, fig(1, **(OLD if i%2 else NEWK)), x+18, y+50, 1); d.rectangle([x+1,y+38,x+35,y+45], fill=(214,196,150))
    put(im, fig(1, **TOP, stance='ready'), 124, 166, 1)
    d.rectangle([96,140,108,166], fill=(50,40,40)); d.rectangle([92,132,112,142], fill=(30,30,36)); d.ellipse([98,134,106,142], fill=(255,255,220)); sparks(d,102,134,10,16,(255,255,230),8)
    return finish(im, 'c6_poster.png', [(660,34,'WANTED',44),(40,560,'saved looks',28),(380,660,'new gear = new poster, more stars',26)], '6  THE WANTED POSTER')
def c7():  # THE QUARTERMASTER'S SCALE
    im, d = new(); planks(d,0,0,W,126,(84,62,70),(66,48,56),12); planks(d,0,126,W,H,(120,84,54),(96,64,42),8)
    for r in range(3):
        d.rectangle([196,30+r*30,316,34+r*30], fill=(60,40,30))
        for c in range(4): item_hat(d,212+c*28,29+r*30,list(RAR)[(r*2+c)%6],1)
    d.rectangle([236,112,300,126], fill=(70,48,36)); put(im, fig(1, hat='tricorn', hatc=(90,50,40), coat='long', coatc=(90,50,40), flip=True), 270, 124, 1); d.rectangle([228,118,316,150], fill=(104,70,44), outline=OUT)
    d.rectangle([118,40,122,150], fill=(200,160,70), outline=OUT); d.rectangle([100,148,140,154], fill=(200,160,70), outline=OUT)
    d.polygon([(70,36),(172,60),(172,64),(70,40)], fill=(220,180,80), outline=OUT)
    for x,y,r,b in ((72,40,'common',1),(170,62,'epic',2)):
        d.line([x,y,x-14,y+40], fill=OUT); d.line([x,y,x+14,y+40], fill=OUT); d.polygon([(x-18,y+40),(x+18,y+40),(x+12,y+48),(x-12,y+48)], fill=(200,160,70), outline=OUT); item_hat(d,x,y+40,r,b)
    arrow(d, 170, 36, 3, s=1)
    put(im, fig(2, **OLD), 40, 170, 2)
    d.ellipse([286,2,314,30], fill=CREAM, outline=OUT); d.line([300,16,300,6], fill=OUT); d.line([300,16,308,16], fill=OUT)
    return finish(im, 'c7_scale.png', [(250,250,'WORN',28),(610,500,'NEW is heavier',28),(960,128,'restock',26),(300,660,'the heavy side wins: tap to wear',28)], '7  THE QUARTERMASTER\'S SCALE')
def c8():  # THE DECK HOIST
    im, d = new(); d.rectangle([0,0,W,96], fill=(60,70,120)); d.rectangle([0,60,W,96], fill=(240,150,110)); d.rectangle([0,96,W,120], fill=(40,110,130)); planks(d,0,120,W,H,(150,104,62),(120,80,48),8)
    d.rectangle([150,0,158,124], fill=(96,60,36)); d.polygon([(158,6),(240,20),(158,34)], fill=(230,220,200), outline=OUT)
    d.line([154,10,60,40], fill=OUT, width=2); d.line([60,40,60,84], fill=OUT)
    d.polygon([(38,84),(82,84),(74,112),(46,112)], fill=(150,120,70), outline=OUT)
    for i in range(4): d.line([40+i*12,84,48+i*8,112], fill=OUT)
    item_hat(d,54,104,'mythical',1); item_hat(d,68,98,'rare',1); sparks(d,60,84,14,22,(255,180,200),2)
    d.rectangle([34,130,86,150], fill=(40,26,20))
    for i,x in enumerate((196,224,252,282)): put(im, fig(1, **(OLD if i%2 else NEWK), flip=True, ghost=(60,50,70)), x, 150+(i%2)*10, 1)
    d.rectangle([100,150,132,172], fill=(110,70,40), outline=OUT)
    put(im, fig(2, **TOP, stance='ready', aura=FIRE), 116, 152, 2)
    statrow(d, 176, 44, (2,1,1,0), vertical=False, gap=15)
    return finish(im, 'c8_hoist.png', [(60,470,'up from the hold',26),(860,440,'the crew reacts',28)], '8  THE DECK HOIST')

if __name__ == '__main__':
    imgs = [f() for f in (c1,c2,c3,c4,c5,c6,c7,c8)]
    sheet = Image.new('RGB', (W*S*2+24, (H*S+8)*4+8), (20,14,18))
    for i, b in enumerate(imgs): sheet.paste(b, (8+(i%2)*(W*S+8), 8+(i//2)*(H*S+8)))
    sheet.save(os.path.join(HERE, 'concepts.png')); print('ok', sheet.size)
