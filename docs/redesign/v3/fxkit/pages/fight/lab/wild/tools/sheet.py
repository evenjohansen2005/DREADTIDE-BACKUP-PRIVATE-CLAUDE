import sys,glob
from PIL import Image
pre,W,sc=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
fs=sorted(glob.glob(pre+'_[0-9]*.png'));w,h=int(1280*sc),int(720*sc)
im=Image.new('RGB',(w*W,h*((len(fs)+W-1)//W)))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((w,h),Image.NEAREST),((i%W)*w,(i//W)*h))
im.save(pre+'_sheet.png')
