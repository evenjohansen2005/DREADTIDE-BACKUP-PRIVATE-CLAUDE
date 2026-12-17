import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src=sys.argv[1]; out=sys.argv[2]
im=Image.open(src).convert('RGBA'); im=im.crop(im.getbbox())
def pixelize(im, h, colors, outline=True):
    w=max(1,round(im.width*h/im.height))
    # premultiply so edge colours do not go dark
    pm=Image.new('RGBA',im.size,(0,0,0,0)); pm.paste(im,(0,0),im)
    small=im.resize((w,h),Image.BOX)
    a=small.split()[3].point(lambda v:255 if v>=110 else 0)
    rgb=small.convert('RGB').filter(ImageFilter.UnsharpMask(1,60,0))
    q=rgb.quantize(colors=colors,method=Image.MEDIANCUT,dither=Image.NONE).convert('RGB')
    res=Image.merge('RGBA',(*q.split(),a))
    if outline:
        pad=Image.new('RGBA',(w+2,h+2),(0,0,0,0)); pad.paste(res,(1,1))
        A=pad.split()[3]; grown=A.filter(ImageFilter.MaxFilter(3))
        ol=Image.new('RGBA',pad.size,(18,14,24,255)); ol.putalpha(grown)
        ol.alpha_composite(pad); res=ol
    return res
H=640
bg=(28,34,52)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
cols=[('The render we have',im,None),('Pixel art, 128 px tall',pixelize(im,128,28),128),('Pixel art, 72 px tall',pixelize(im,72,20),72)]
cw=480; W=cw*3; canvas=Image.new('RGB',(W,H+250),bg); d=ImageDraw.Draw(canvas)
for i,(lab,p,h) in enumerate(cols):
    if h: 
        k=H//p.height; big=p.resize((p.width*k,p.height*k),Image.NEAREST)
    else:
        big=p.resize((round(p.width*H/p.height),H),Image.LANCZOS)
    x=i*cw+(cw-big.width)//2; canvas.paste(big,(x,60+(H-big.height)),big)
    d.text((i*cw+cw//2,28),lab,font=font,fill=(240,232,210),anchor='mm')
    # real size on a fight screen: 150 px tall
    fh=150
    if h:
        k=max(1,round(fh/p.height)); fs=p.resize((p.width*k,p.height*k),Image.NEAREST)
    else:
        fs=p.resize((round(p.width*fh/p.height),fh),Image.LANCZOS)
    canvas.paste(fs,(i*cw+cw//2-fs.width//2,H+80+(160-fs.height)),fs)
d.text((W//2,H+72),'The same three at the size of a fighter on a fight screen',font=small,fill=(170,180,200),anchor='mm')
canvas.save(out)
print(canvas.size)
