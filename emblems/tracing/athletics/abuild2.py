import sys,cv2,numpy as np
sys.path.insert(0,'/tmp/ar2');sys.path.insert(0,'/tmp/hv');sys.path.insert(0,'/tmp/so')
import prep, build_hs as BH
N=27;C=prep.C;s=0.55;Z=2;GY=350
def sdf(m):
    m=m.astype(np.uint8)
    din=cv2.distanceTransform(m,cv2.DIST_L2,5);dout=cv2.distanceTransform(1-m,cv2.DIST_L2,5)
    return dout-din
BODY=[prep.body(k) for k in range(N)]
_h=[];import numpy as _np
for b in BODY:
    ys,xs=_np.where(b[0]);_h.append(ys.max()-ys.min())
_pf=_np.polyfit(_np.arange(N),_h,1);HREF=_np.polyval(_pf,13)
def _rescale(m,k):
    f=HREF/_np.polyval(_pf,k)
    M=cv2.getRotationMatrix2D((C/2,C*0.42),0,f)
    return (cv2.warpAffine(m.astype(_np.float32),M,(C,C))>0.5).astype(_np.uint8)
BODY=[(_rescale(b[0],k),b[1]) for k,b in enumerate(BODY)]
S0=np.array([sdf(b[0]) for b in BODY],np.float32)
# temporal smoothing
def tsmooth(S,sig=0.7):
    out=np.zeros_like(S);w=np.exp(-0.5*(np.arange(-3,4)/sig)**2)
    for k in range(len(S)):
        acc=0;ws=0
        for j,wj in zip(range(k-3,k+4),w):
            if 0<=j<len(S): acc=acc+wj*S[j];ws+=wj
        out[k]=acc/ws
    return out
for _k in (0,9,20,11):
    nb=[S0[j] for j in (_k-1,_k+1) if 0<=j<N]
    S0[_k]=np.minimum(S0[_k],sum(nb)/len(nb)+2)
S=tsmooth(S0,0.5)
LOW=[]
for k in range(N):
    ys,xs=np.where(S[k]<0);LOW.append(ys.max())
def shape_at(p):
    # p: fractional frame index
    a=int(np.floor(p));b=min(a+1,N-1);u=p-a
    return S[a]*(1-u)+S[b]*u
def low_at(p):
    a=int(np.floor(p));b=min(a+1,N-1);u=p-a;return LOW[a]*(1-u)+LOW[b]*u
AY=C*0.42;AX=C/2
def path_for(p):
    sd=shape_at(p)
    big=cv2.resize(sd,None,fx=s*Z,fy=s*Z,interpolation=cv2.INTER_LINEAR)
    m=(big<0).astype(np.uint8)
    cs,_=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    d=''
    for c in cs:
        if abs(cv2.contourArea(c))<40*Z*Z: continue
        c=c[:,0,:].astype(np.float32);k=3
        cpp=np.concatenate([c[-k:],c,c[:k]],0)
        c2=cv2.GaussianBlur(cpp.reshape(-1,1,2),(1,2*k+1),k/2.0).reshape(-1,2)[k:-k]
        a=cv2.approxPolyDP(c2.reshape(-1,1,2),1.1,True)[:,0,:].astype(float)/Z
        a[:,0]-=AX*s;a[:,1]-=AY*s
        d+=BH.spath(a,True)
    return d
