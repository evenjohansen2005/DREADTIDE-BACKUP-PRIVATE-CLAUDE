# COLOUR-VISION CHECK of a palette (written by a wave-D research helper, adopted into tools/ by Opus 5.5 on 2026-12-16 15:04 UTC after reading it: numpy + colour-science only).
# Usage: python3 tools/cvd_check.py   (edit COLS to check another palette). Simulates protanopia/deuteranopia/tritanopia (Machado 2009) and reports CIEDE2000 between every pair; pairs under ~10 are hard to tell apart.
"""CVD simulation of rarity colours. Machado et al. 2009 (severity 1.0) and Brettel et al. 1997
(two half-planes in LMS, Vienot 1999 sRGB->LMS matrix, anchors from CIE 1931 2-deg CMFs).
CIEDE2000 own implementation, cross-checked against colour-science."""
import numpy as np, itertools, colour

COLS = {"COMMON":"#C8D0DC","UNCOMMON":"#5CE06A","RARE":"#4AA0FF","EPIC":"#B060FF",
        "LEGENDARY":"#FFD23C","MYTHICAL":"#FF2E63","CALAMITY":"#19D3C5"}
BG = ("NAVY","#0B1026")

def hex2srgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def to_lin(c): c=np.asarray(c); return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def to_srgb(c): c=np.clip(c,0,1); return np.where(c<=0.0031308,12.92*c,1.055*c**(1/2.4)-0.055)

MACHADO = {
 "protanopia": np.array([[0.152286,1.052583,-0.204868],[0.114503,0.786281,0.099216],[-0.003882,-0.048116,1.051998]]),
 "deuteranopia": np.array([[0.367322,0.860646,-0.227968],[0.280085,0.672501,0.047413],[-0.011820,0.042940,0.968881]]),
 "tritanopia": np.array([[1.255528,-0.076749,-0.178779],[-0.078411,0.930809,0.147602],[0.004733,0.691367,0.303900]]),
}
# Brettel 1997
LMS_RGB = np.array([[0.17882,0.43516,0.04119],[0.03456,0.27155,0.03867],[0.00030,0.00184,0.01467]])  # Vienot 1999
RGB_LMS = np.linalg.inv(LMS_RGB)
XYZ_TO_LINRGB = np.array([[3.2404542,-1.5371385,-0.4985314],[-0.9692660,1.8760108,0.0415560],[0.0556434,-0.2040259,1.0572252]])
cmfs = colour.MSDS_CMFS["CIE 1931 2 Degree Standard Observer"]
def lms_wl(wl): return LMS_RGB @ (XYZ_TO_LINRGB @ cmfs[wl])
WHITE = LMS_RGB @ np.ones(3)
ANCH = {"protanopia":(0,475,575),"deuteranopia":(1,475,575),"tritanopia":(2,485,660)}
def brettel(lin, kind):
    idx,a1,a2 = ANCH[kind]; lms = LMS_RGB @ lin
    n1=np.cross(WHITE,lms_wl(a1)); n2=np.cross(WHITE,lms_wl(a2))
    sep=np.cross(WHITE, np.eye(3)[idx])  # plane through white and the missing-cone axis
    n = n1 if np.dot(sep,lms)*np.dot(sep,lms_wl(a1))>=0 else n2
    out=lms.copy(); others=[i for i in range(3) if i!=idx]
    out[idx] = -(n[others[0]]*lms[others[0]]+n[others[1]]*lms[others[1]])/n[idx]
    return RGB_LMS @ out

def simulate(hexc, kind, model):
    lin=to_lin(hex2srgb(hexc))
    if kind=="normal": s=lin
    elif model=="machado": s=MACHADO[kind]@lin
    else: s=brettel(lin,kind)
    return to_srgb(s)

def srgb2lab(s):
    lin=to_lin(s); M=np.array([[0.4124564,0.3575761,0.1804375],[0.2126729,0.7151522,0.0721750],[0.0193339,0.1191920,0.9503041]])
    xyz=M@lin; wn=np.array([0.95047,1.0,1.08883]); t=xyz/wn
    f=np.where(t>(6/29)**3,np.cbrt(t),t/(3*(6/29)**2)+4/29)
    return np.array([116*f[1]-16,500*(f[0]-f[1]),200*(f[1]-f[2])])

def de2000(l1,l2):
    L1,a1,b1=l1; L2,a2,b2=l2
    C1=np.hypot(a1,b1); C2=np.hypot(a2,b2); Cb=(C1+C2)/2
    G=0.5*(1-np.sqrt(Cb**7/(Cb**7+25**7)))
    a1p,a2p=(1+G)*a1,(1+G)*a2; C1p,C2p=np.hypot(a1p,b1),np.hypot(a2p,b2)
    h1p=np.degrees(np.arctan2(b1,a1p))%360; h2p=np.degrees(np.arctan2(b2,a2p))%360
    dL=L2-L1; dC=C2p-C1p
    dh=h2p-h1p
    if C1p*C2p==0: dh=0
    elif dh>180: dh-=360
    elif dh<-180: dh+=360
    dH=2*np.sqrt(C1p*C2p)*np.sin(np.radians(dh/2))
    Lb=(L1+L2)/2; Cbp=(C1p+C2p)/2
    if C1p*C2p==0: hb=h1p+h2p
    elif abs(h1p-h2p)<=180: hb=(h1p+h2p)/2
    elif h1p+h2p<360: hb=(h1p+h2p+360)/2
    else: hb=(h1p+h2p-360)/2
    T=1-0.17*np.cos(np.radians(hb-30))+0.24*np.cos(np.radians(2*hb))+0.32*np.cos(np.radians(3*hb+6))-0.20*np.cos(np.radians(4*hb-63))
    dth=30*np.exp(-((hb-275)/25)**2); RC=2*np.sqrt(Cbp**7/(Cbp**7+25**7))
    SL=1+0.015*(Lb-50)**2/np.sqrt(20+(Lb-50)**2); SC=1+0.045*Cbp; SH=1+0.015*Cbp*T; RT=-np.sin(np.radians(2*dth))*RC
    return float(np.sqrt((dL/SL)**2+(dC/SC)**2+(dH/SH)**2+RT*(dC/SC)*(dH/SH)))

def relL(s): l=to_lin(s); return 0.2126*l[0]+0.7152*l[1]+0.0722*l[2]
def contrast(s1,s2): a,b=sorted([relL(s1),relL(s2)],reverse=True); return (a+0.05)/(b+0.05)

# cross-check implementation
for (x,y) in [("#C8D0DC","#5CE06A"),("#FF2E63","#B060FF")]:
    a,b=srgb2lab(hex2srgb(x)),srgb2lab(hex2srgb(y))
    ref=colour.delta_E(a,b,method="CIE 2000")
    assert abs(de2000(a,b)-ref)<1e-6,(de2000(a,b),ref)
print("CIEDE2000 implementation matches colour-science.\n")

names=list(COLS)
for model in ["machado","brettel"]:
  for kind in ["normal","protanopia","deuteranopia","tritanopia"]:
    if kind=="normal" and model=="brettel": continue
    sims={n:simulate(COLS[n],kind,model) for n in names}; bg=simulate(BG[1],kind,model)
    print(f"=== {kind} ({model if kind!='normal' else 'unsimulated'}) ===")
    for n in names:
        h='#%02X%02X%02X'%tuple(np.round(sims[n]*255).astype(int))
        print(f"  {n:10s} {COLS[n]} -> {h}  L*={srgb2lab(sims[n])[0]:5.1f}  contrast vs navy {contrast(sims[n],bg):5.2f}:1")
    pairs=sorted(((de2000(srgb2lab(sims[a]),srgb2lab(sims[b])),a,b) for a,b in itertools.combinations(names,2)))
    print("  Closest pairs (CIEDE2000):")
    for d,a,b in pairs[:7]: print(f"    {a:10s} vs {b:10s} dE00={d:5.1f}  dL*={abs(srgb2lab(sims[a])[0]-srgb2lab(sims[b])[0]):4.1f}")
    print()
