import sys,cv2,numpy as np,re
sys.path.insert(0,'/tmp/sd');sys.path.insert(0,'/tmp/hv')
import dseg
from build_hs import spath
from svgpathtools import parse_path
Z=2;SZ=512*Z
s=1.15;AX,AY=166,200
NAMES=dseg.NAMES
def icon(fx,fy): return 256+s*(fx-AX),256+s*(fy-AY)
M=np.float32([[s*Z,0,(256-s*AX)*Z],[0,s*Z,(256-s*AY)*Z]])
def warp(m):
    w=cv2.warpAffine(m.astype(np.float32),M,(SZ,SZ),flags=cv2.INTER_LINEAR)
    return (cv2.GaussianBlur(w,(0,0),0.8*Z)>0.5).astype(np.uint8)
def sdf(m):
    m=m.astype(np.uint8)
    return np.clip(cv2.distanceTransform(1-m,cv2.DIST_L2,5)-cv2.distanceTransform(m,cv2.DIST_L2,5),-250,250).astype(np.float32)
BH_K,BH_T,SMIN=15,30,60
def seams(f,m):
    L=cv2.GaussianBlur(cv2.cvtColor(f,cv2.COLOR_BGR2LAB)[...,0],(0,0),1.2)
    bh=cv2.morphologyEx(L,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(BH_K,BH_K)))
    reg=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    c=((bh>BH_T)&(reg>0)).astype(np.uint8)
    nl,lb,st,_=cv2.connectedComponentsWithStats(c);o=np.zeros_like(c)
    for i in range(1,nl):
        x,y,w,h,a=st[i]
        if a>=SMIN and max(w,h)>=18: o[lb==i]=1
    return o
def holec(n,m):
    f=cv2.imread('/tmp/sd/f/%s.png'%n);lab=cv2.cvtColor(cv2.GaussianBlur(f,(5,5),0),cv2.COLOR_BGR2LAB).astype(int)
    c=((lab[...,0]<120)&(np.abs(lab[...,1]-128)<14)&(np.abs(lab[...,2]-128)<16)).astype(np.uint8)
    c[:100]=0;c[260:]=0;c[:,:60]=0;c[:,300:]=0
    ys,xs=np.where(c)
    return (float(np.median(xs)),float(np.median(ys))) if len(xs)>80 else None
RAW={};SEAM={};HC={}
for n in NAMES:
    f,m=dseg.mask(n);sm=seams(f,m);SEAM[n]=sm;RAW[n]=(sdf(warp(m)),sdf(warp(sm)));HC[n]=holec(n,m)
def cp(m,eps=1.1,minarea=20):
    cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);d=''
    for c in cs:
        if abs(cv2.contourArea(c))<minarea*Z*Z: continue
        c=c[:,0,:].astype(np.float32);k=int(2*Z)|1
        cpp=np.concatenate([c[-k:],c,c[:k]],0)
        c2=cv2.GaussianBlur(cpp.reshape(-1,1,2),(1,2*k+1),k/2.0).reshape(-1,2)[k:-k]
        a=cv2.approxPolyDP(c2.reshape(-1,1,2),eps*Z/2,True)[:,0,:].astype(float)/Z
        d+=spath(a,True)
    return d
def draw(sa,sd,lw=5):
    H=(sa<0).astype(np.uint8)
    nl,lb,st,_=cv2.connectedComponentsWithStats(H);best=max(range(1,nl),key=lambda i:st[i,4]);H=dseg.fill((lb==best).astype(np.uint8),0) if False else (lb==best).astype(np.uint8)
    C=((sd<lw*0.5)&(cv2.erode(H,np.ones((5,5),np.uint8))>0)).astype(np.uint8)
    out='<path class="f" d="%s"/>'%cp(H)
    c=cp(C,minarea=6)
    if c: out+='<path class="k" d="%s"/>'%c
    return out
def bag_d(bs,nx,ny,rot=0):
    t=open('/tmp/gi/repo/lorc/swap-bag.svg').read()
    d=' '.join(re.findall(r'<path fill="#fff" d="([^"]+)"',t))
    p=parse_path(d).translated(complex(-280,-172)).scaled(-bs*s,bs*s)
    if rot: p=p.rotated(rot,origin=0j)
    return p.translated(complex(*icon(nx,ny))).d()
def mark_d(bs,nx,ny):
    X,Y=icon(nx,ny);cx,cy=X-(228-280)*bs*s,Y+(385-172)*bs*s;r=int(30*bs*s/0.72)
    return 'M%.1f %.1fa%d %d 0 1 0 %d 0a%d %d 0 1 0 %d 0Z'%(cx-r,cy,r,r,2*r,r,r,-2*r)+'M%.1f %.1fl%.1f -%.1f %.1f %.1f %.1f -%.1f %.1f %.1f'%(cx-r*0.52,cy+r*0.19,r*.26,r*.41,r*.26,r*.41,r*.26,r*.41,r*.26,r*.41)
STY='<style>.f{fill:#f3e6c4;fill-rule:evenodd;stroke:#2c5642;stroke-width:15px;stroke-linejoin:round;paint-order:stroke}.k{fill:#2c5642}.mk{fill:none;stroke:#2c5642;stroke-width:8px;stroke-linejoin:round;stroke-linecap:round}</style>'
def med(inner,m='#2c5642'):
    h=m.lstrip('#');r,g,b=[int(h[i:i+2],16) for i in (0,2,4)]
    lt='#%02x%02x%02x'%tuple(int(v*0.86+255*0.14) for v in (r,g,b));dk='#%02x%02x%02x'%tuple(int(v*0.52) for v in (r,g,b))
    return '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="g" cx="50%%" cy="40%%" r="60%%"><stop offset="0" stop-color="%s"/><stop offset=".46" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient><clipPath id="c"><circle cx="256" cy="256" r="222"/></clipPath></defs><rect width="512" height="512" fill="#e9d9b4"/><circle cx="256" cy="256" r="244" fill="#140a05"/><circle cx="256" cy="256" r="240" fill="#c9a24e"/><circle cx="256" cy="256" r="226" fill="#140a05"/><circle cx="256" cy="256" r="222" fill="url(#g)"/><g clip-path="url(#c)">'''%(lt,m,dk)+STY+inner+'</g></svg>'
def rend(svg,size):
    import subprocess
    open('/tmp/sd/_p.svg','w').write(svg);subprocess.run(['rsvg-convert','-w',str(size),'-h',str(size),'/tmp/sd/_p.svg','-o','/tmp/sd/_p.png'],check=True)
    return cv2.imread('/tmp/sd/_p.png')
