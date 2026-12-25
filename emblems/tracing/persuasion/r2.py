import cv2,numpy as np,sys,cairosvg
sys.path.insert(0,'/tmp/hv')
from final_lab import get
from pad import padded,PAD
import render as R
W0,H0=543,365
K='#3a2a0c';IV='#f3e6c4'
CEN=R.CEN;REF=150.0
S=1.0;OX=256;OY=256;CX=262;CY=200
Z=2  # raster px per unit
def M(n):
    dy=CEN[n]-REF
    # x_i = (W0-1-x-CX)*S+OX ; y_i=(y-dy-CY)*S+OY  (in units) -> *Z px
    return np.float32([[-S*Z,0,(W0-1-CX)*S*Z+OX*Z],[0,S*Z,(-dy-CY)*S*Z+OY*Z]])
def Mp(n):
    m=M(n).copy();m[0,2]+=S*Z*PAD;m[1,2]-=S*Z*PAD;return m
def Tu(pts,n):
    pts=np.asarray(pts,float);m=M(n)/Z
    return pts@m[:,:2].T+m[:,2]
def warp(mask,n,big=False):
    return cv2.warpAffine(mask.astype(np.float32),Mp(n),((512+2*BIGP)*Z if big else 512*Z,(512+2*BIGP)*Z if big else 512*Z),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
BIGP=0
def smooth(fm,sig=1.5):
    b=cv2.GaussianBlur(fm,(0,0),sig*S*Z/1.0)
    return (b>0.5).astype(np.uint8)
def cpath(m,eps=1.2,minarea=60):
    cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    d=''
    for c in cs:
        if abs(cv2.contourArea(c))<minarea*Z*Z: continue
        c=c[:,0,:].astype(np.float32);k=int(2*Z)|1
        cp=np.concatenate([c[-k:],c,c[:k]],0)
        c2=cv2.GaussianBlur(cp.reshape(-1,1,2),(1,2*k+1),k/2.0).reshape(-1,2)[k:-k]
        a=cv2.approxPolyDP(c2.reshape(-1,1,2),eps*Z/2,True)[:,0,:].astype(float)/Z
        d+=R.cr_path(a,True)
    return d
def layer(m,sw=15):
    d=cpath(m)
    if not d: return ''
    return '<path d="%s" fill="none" stroke="%s" stroke-width="%d" stroke-linejoin="round"/><path d="%s" fill="%s" fill-rule="evenodd"/>'%(d,K,sw,d,IV)
def creases_svg(n,f,lab):
    s=''
    for c,p in R.creases(n,f,lab):
        q=Tu(np.asarray(p),n) if False else None
    return s
def masks(n):
    f,lab,L=padded(n)
    return f,lab,smooth(warp(L==1,n)),smooth(warp(L==2,n))
def crease_paths(n,f,lab):
    out=[]
    # R.creases returns points already transformed by R.T; recompute raw by inverting R.T
    for c,p in R.creases(n,f,lab):
        p=np.asarray(p);x=(p[:,0]-R.OX)/R.S+R.CX;y=(p[:,1]-R.OY)/R.S+R.CY
        raw=np.stack([R.W0-1-x,y+(R.CEN[n]-R.REF)],1)
        out.append(Tu(raw,n))
    return out
def frame(n,Dm=None,Pm=None,cre=True,dshift=(0,0),pshift=(0,0)):
    f,lab,D,P=masks(n)
    if Dm is not None: D=Dm
    if Pm is not None: P=Pm
    s='<g transform="translate(%g %g)">%s</g>'%(dshift[0],dshift[1],layer(D))
    s+='<g transform="translate(%g %g)">%s'%(pshift[0],pshift[1],layer(P))
    if cre:
        for p in crease_paths(n,f,lab):
            s+='<path d="%s" fill="none" stroke="%s" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'%(R.cr_path(p,False),K)
    return s+'</g>'
wrap=R.wrap
if __name__=='__main__':
    ns=[int(x) for x in sys.argv[1].split(',')]
    ims=[wrap(frame(n),300) for n in ns]
    for i,n in enumerate(ns): cv2.putText(ims[i],str(n),(8,24),0,0.7,(0,0,0),2)
    cols=4
    while len(ims)%cols: ims.append(np.full_like(ims[0],255))
    cv2.imwrite('/tmp/hv/seg/r.png',np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]))
