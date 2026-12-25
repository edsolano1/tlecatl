# Persuasion: temporally smoothed (SDF) frames with 2x in-betweens
import sys,cv2,numpy as np
sys.path.insert(0,'/tmp/hv')
import build_hs as H, r2, render as R
Z=r2.Z;SZ=512*Z
def line_mask(paths,w=6):
    m=np.zeros((SZ,SZ),np.uint8)
    for p in paths:
        q=(np.asarray(p)*Z).astype(np.int32)
        if len(q)>1: cv2.polylines(m,[q],False,1,thickness=int(w*Z),lineType=cv2.LINE_8)
    return m
def sdf(m):
    m=m.astype(np.uint8)
    return np.clip(cv2.distanceTransform(1-m,cv2.DIST_L2,5)-cv2.distanceTransform(m,cv2.DIST_L2,5),-250,250).astype(np.float16)
DK,RO=H.DK,H.RO
LAY={}
for k in DK:
    LAY[k]={'D':H.Dfull[k],'cD':line_mask(H.data[k][4][1])}
for k in RO:
    f,lab,D,P,cr=H.data[k]
    LAY[k]={'D':D,'P':P,'cD':line_mask(cr[1]),'cP':line_mask(cr[2])}
SD={k:{n:sdf(m) for n,m in v.items()} for k,v in LAY.items()}
def smooth_seq(keys,names,sig=0.75,rad=2):
    out={}
    w=np.exp(-0.5*(np.arange(-rad,rad+1)/sig)**2)
    for i,k in enumerate(keys):
        out[k]={}
        for n in names:
            acc=np.zeros((SZ,SZ),np.float32);ws=0
            for j,wj in zip(range(i-rad,i+rad+1),w):
                if 0<=j<len(keys): acc+=wj*SD[keys[j]][n].astype(np.float32);ws+=wj
            out[k][n]=(acc/ws).astype(np.float16)
    return out
SM=smooth_seq(DK,['D','cD']);SM.update(smooth_seq(RO,['D','P','cD','cP']))
def mask_of(v): return (v<0).astype(np.uint8)
def layer_path(m): return H.cp(m)
def frame_paths(sdfs):
    # sdfs: dict name->sdf ; returns svg string
    s=''
    D=mask_of(sdfs['D']);P=mask_of(sdfs['P']) if 'P' in sdfs else None
    s+='<path class="f" d="%s"/>'%layer_path(D)
    ck=mask_of(sdfs['cD'])&D
    if P is not None:
        s+='<path class="f" d="%s"/>'%layer_path(P)
        ck=(ck&(1-P))|(mask_of(sdfs['cP'])&P)
    d=layer_path_lines(ck)
    if d: s+='<path class="k" d="%s"/>'%d
    return s
def layer_path_lines(m):
    cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    d=''
    for c in cs:
        if abs(cv2.contourArea(c))<6*Z*Z: continue
        c=c[:,0,:].astype(np.float32);k=3
        cpp=np.concatenate([c[-k:],c,c[:k]],0)
        c2=cv2.GaussianBlur(cpp.reshape(-1,1,2),(1,2*k+1),1.2).reshape(-1,2)[k:-k]
        a=cv2.approxPolyDP(c2.reshape(-1,1,2),1.0,True)[:,0,:].astype(float)/Z
        d+=H.spath(a,True)
    return d
def blend(a,b,u): return {n:(a[n].astype(np.float32)*(1-u)+b[n].astype(np.float32)*u) for n in a}
# frames list: (id, sdfs)
FR={}
for k in DK: FR['d%d'%k]=SM[k]
for i,k in enumerate(RO):
    FR['r%d'%k]=SM[k]
    if i+1<len(RO): FR['r%dh'%k]=blend(SM[k],SM[RO[i+1]],0.5)
for i,k in enumerate(DK):
    if i+1<len(DK): FR['d%dh'%k]=blend(SM[k],SM[DK[i+1]],0.5)

T=6.0
tN=lambda N:0.80+(N-20)/24
FWDL=[];FT={}
for k in DK:
    FWDL.append('d%d'%k);FT['d%d'%k]=0.15 if k==18 else tN(k)
    if k<28: FWDL.append('d%dh'%k);FT['d%dh'%k]=tN(k)+1/48
for k in RO:
    FWDL.append('r%d'%k);FT['r%d'%k]=tN(k)
    if k<52: FWDL.append('r%dh'%k);FT['r%dh'%k]=tN(k)+1/48
REVL=['r%d'%k for k in range(51,28,-1)]+['d%d'%k for k in range(28,17,-1)]
RT={};t=4.20
for f in REVL: RT[f]=t;t+=1/48
SLIDE_IN=(0.15,0.70);SLIDE_OUT=(RT['d18']+0.08,RT['d18']+0.50)
LP=H.LP;LIGHT=[(0.70,-200,330,-12)]+[(tN(N),)+LP[N] for N in (22,24,26,28)]
LREV=[(RT['d28'],0,0,0),(RT['d26'],-21,38,0),(RT['d24'],-66,110,-4),(RT['d22'],-111,182,-8),(SLIDE_OUT[0]+0.25,-200,330,-12)]
def windows(f):
    w=[]
    i=FWDL.index(f);e=FT[FWDL[i+1]] if i+1<len(FWDL) else RT[REVL[0]]
    w.append((FT[f],e))
    if f in RT:
        j=REVL.index(f);w.append((RT[f],RT[REVL[j+1]] if j+1<len(REVL) else SLIDE_OUT[1]))
    return w
def svg_body():
    s=''
    for f in FWDL:
        if f.startswith('d'):
            inner=frame_paths(FR[f])
            if f=='d18': inner='<g class="hds">'+inner+'</g>'
            s+='<g class="hf h%s">%s</g>'%(f,inner)
    s+='<g class="hl"><g class="hlt">%s</g></g>'%H.layer_svg(H.P5,H.data[28][4][2]).replace('class="c"','class="kc"')
    for f in FWDL:
        if f.startswith('r'): s+='<g class="hf h%s">%s</g>'%(f,frame_paths(FR[f]))
    return s
def pct(t): return '%.2f%%'%(100*t/T)
def vis_kf(name,wins):
    pts=[(0,0)]
    for a,b in wins: pts+=[(a,1),(b,0)]
    pts=sorted(pts)
    return '@keyframes %s{%s100%%{opacity:0}}'%(name,''.join('%s{opacity:%d}'%(pct(t),v) for t,v in pts))
def kfs():
    k_=[];an=[]
    for f in FWDL:
        k_.append(vis_kf('hs%s'%f,windows(f)));an.append(('.h%s'%f,'hs%s'%f,'step-end'))
    k_.append(vis_kf('hsLv',[(LIGHT[0][0],FT['r29']),(RT['d28'],SLIDE_OUT[0]+0.25)]));an.append(('.hl','hsLv','step-end'))
    pts=[(0,-200,330,-12)]+LIGHT+LREV+[(T,-200,330,-12)]
    k_.append('@keyframes hsLt{'+''.join('%s{transform:translate(%dpx,%dpx) rotate(%ddeg)}'%(pct(t),dx,dy,a) for t,dx,dy,a in pts)+'}');an.append(('.hlt','hsLt','linear'))
    a,b=SLIDE_IN;c,d=SLIDE_OUT
    k_.append('@keyframes hsDs{0%%,%s{transform:translateX(320px);animation-timing-function:cubic-bezier(.2,.7,.3,1)}%s,%s{transform:translateX(0);animation-timing-function:cubic-bezier(.6,0,.8,.4)}%s,100%%{transform:translateX(320px)}}'%(pct(a),pct(b),pct(c),pct(d)))
    p0=2.30
    seq=[(0,0,0),(p0,0,0),(p0+0.15,-14,-2),(p0+0.30,12,1.5),(p0+0.45,-12,-1.5),(p0+0.60,10,1),(p0+0.75,-6,-.6),(p0+0.90,0,0),(T,0,0)]
    k_.append('@keyframes hsPump{'+''.join('%s{transform:translateY(%gpx) rotate(%gdeg)}'%(pct(t),y,r) for t,y,r in seq)+'}')
    return k_,an
