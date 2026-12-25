import sys,json,cv2,numpy as np,cairosvg
sys.path.insert(0,'/tmp/hv')
import r2,render as R
K='#3a2a0c';IV='#f3e6c4';Z=r2.Z
def spath(p,closed):
    p=np.round(np.asarray(p,float)).astype(int)
    # dedupe consecutive
    q=[p[0]]
    for x in p[1:]:
        if (x!=q[-1]).any(): q.append(x)
    p=np.array(q);n=len(p)
    if n<2: return ''
    pf=p.astype(float)
    out='M%d %d'%tuple(p[0]);cur=p[0].copy()
    rng=range(n) if closed else range(n-1)
    for i in rng:
        p0=pf[i-1] if (closed or i>0) else pf[i];p1=pf[i];p2=pf[(i+1)%n];p3=pf[(i+2)%n] if (closed or i+2<n) else p2
        c1=p1+(p2-p0)/6;c2=p2-(p3-p1)/6
        c2=np.round(c2).astype(int);e=p[(i+1)%n]
        if i==0 and not closed or (i==0 and closed):
            c1=np.round(c1).astype(int)
            out+='c%d %d %d %d %d %d'%(c1[0]-cur[0],c1[1]-cur[1],c2[0]-cur[0],c2[1]-cur[1],e[0]-cur[0],e[1]-cur[1])
        else:
            out+='s%d %d %d %d'%(c2[0]-cur[0],c2[1]-cur[1],e[0]-cur[0],e[1]-cur[1])
        cur=e.copy()
    out=out.replace(' -','-')
    return out+('z' if closed else '')
def cp(m,eps=2.6,minarea=60):
    cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    d=''
    for c in cs:
        if abs(cv2.contourArea(c))<minarea*Z*Z: continue
        c=c[:,0,:].astype(np.float32);k=int(2*Z)|1
        cpp=np.concatenate([c[-k:],c,c[:k]],0)
        c2=cv2.GaussianBlur(cpp.reshape(-1,1,2),(1,2*k+1),k/2.0).reshape(-1,2)[k:-k]
        a=cv2.approxPolyDP(c2.reshape(-1,1,2),eps*Z/2,True)[:,0,:].astype(float)/Z
        d+=spath(a,True)
    return d
def fmt(d): return d
def layer_svg(m,creases):
    d=fmt(cp(m))
    s='<path class="f" d="%s"/>'%d
    if creases: s+='<path class="c" d="%s"/>'%''.join(spath(p,False) for p in creases)
    return s
def crease_split(n,f,lab):
    out={1:[],2:[]}
    cl=R.creases(n,f,lab)
    def ln(p):
        p=np.asarray(p);return np.sum(np.hypot(*np.diff(p,axis=0).T))
    keep=[]
    for c in (1,2):
        cc=sorted([x for x in cl if x[0]==c],key=lambda x:-ln(x[1]))
        keep+= [x for x in cc[:5] if ln(x[1])>=14]
    for c,p in keep:
        p=np.asarray(p);x=(p[:,0]-R.OX)/R.S+R.CX;y=(p[:,1]-R.OY)/R.S+R.CY
        raw=np.stack([R.W0-1-x,y+(R.CEN[n]-R.REF)],1)
        out[c].append(r2.Tu(raw,n))
    return out
data={}
NS=list(range(18,53))
for k in NS:
    f,lab,D,P=r2.masks(k);data[k]=(f,lab,D,P,crease_split(k,f,lab))
DK=list(range(18,29));RO=list(range(29,53))
Dfull={}
for k in DK:
    D=data[k][2]
    if k>18: D=D|(Dfull[k-1]&cv2.dilate(data[k][3],np.ones((11,11),np.uint8)))
    Dfull[k]=D
P5=data[28][3];ys,xs=np.where(P5);LC=(xs.mean()/Z,ys.mean()/Z)
tN=lambda N:0.80+(N-20)/24
LP={22:(-111,182,-8),24:(-66,110,-4),26:(-21,38,0),28:(0,0,0)}
LIGHT=[(0.70,-200,330,-12)]+[(tN(N),)+LP[N] for N in (22,24,26,28)]
T=6.0
FWD={18:0.15}
for N in range(19,53): FWD[N]=tN(N)
REVL=list(range(50,29,-2))+[28,26,24,22,20,18]
REV={};t=4.20
for N in REVL: REV[N]=t;t+=1/24
OUT0=REV[18]+0.08
SLIDE_IN=(0.15,0.70);SLIDE_OUT=(OUT0,OUT0+0.42)
LREV=[(REV[28],0,0,0),(REV[26],-21,38,0),(REV[24],-66,110,-4),(REV[22],-111,182,-8),(SLIDE_OUT[0]+0.25,-200,330,-12)]
def windows(k):
    w=[(FWD[k],FWD[k+1] if k<52 else REV[REVL[0]])]
    if k in REV:
        i=REVL.index(k);w.append((REV[k],REV[REVL[i+1]] if i+1<len(REVL) else SLIDE_OUT[1]))
    return w
def svg_body():
    s=''
    for k in DK:
        cre=data[k][4][1]
        s+='<g class="hf hd%d">%s</g>'%(k,layer_svg(Dfull[k],cre))
    s+='<g class="hl"><g class="hlt">%s</g></g>'%layer_svg(P5,data[28][4][2])
    for k in RO:
        f,lab,D,P,cr=data[k]
        s+='<g class="hf hr%d">%s%s</g>'%(k,layer_svg(D,cr[1]),layer_svg(P,cr[2]))
    return s
def pct(t): return '%.2f%%'%(100*t/T)
def vis_kf(name,wins):
    pts=[(0,0)]
    for a,b in wins: pts+=[(a,1),(b,0)]
    pts=sorted(pts)
    body=''.join('%s{opacity:%d}'%(pct(t),v) for t,v in pts)
    return '@keyframes %s{%s100%%{opacity:0}}'%(name,body)
def css(B):
    out=[]
    sel=B+'.sk-persuasion>.ga>svg'
    out.append(sel+' .o{fill:none!important;stroke:%s;stroke-width:15px;stroke-linejoin:round}'%K)
    out.append(sel+' .f{fill:%s!important;fill-rule:evenodd}'%IV)
    out.append(sel+' .c{fill:none!important;stroke:%s;stroke-width:5px;stroke-linecap:round;stroke-linejoin:round}'%K)
    out.append(sel+' .hf,'+sel+' .hl{opacity:0}')
    out.append(sel+' .hlt{transform-box:view-box;transform-origin:%.0fpx %.0fpx}'%LC)
    out.append(sel+' .hd0 >*{}')
    return out
def kfs():
    k_=[]
    anims=[]
    for k in DK:
        k_.append(vis_kf('hsD%d'%k,windows(k)));anims.append(('.hd%d'%k,'hsD%d'%k,'step-end'))
    for k in RO:
        k_.append(vis_kf('hsR%d'%k,windows(k)));anims.append(('.hr%d'%k,'hsR%d'%k,'step-end'))
    # light visibility
    k_.append(vis_kf('hsLv',[(LIGHT[0][0],FWD[29]),(REV[28],SLIDE_OUT[0]+0.25)]));anims.append(('.hl','hsLv','step-end'))
    # light transform: forward path then reverse path
    fr=[(t,dx,dy,a) for t,dx,dy,a in LIGHT]
    pts=[(0,-200,330,-12)]+fr+LREV+[(T,-200,330,-12)]
    k_.append('@keyframes hsLt{'+''.join('%s{transform:translate(%dpx,%dpx) rotate(%ddeg)}'%(pct(t),dx,dy,a) for t,dx,dy,a in pts)+'}')
    anims.append(('.hlt','hsLt','linear'))
    # dark slide in/out on hd0 inner content: use translate on .hd0
    a,b=SLIDE_IN;c,d=SLIDE_OUT
    k_.append('@keyframes hsDs{0%%,%s{transform:translateX(320px);animation-timing-function:cubic-bezier(.2,.7,.3,1)}%s,%s{transform:translateX(0);animation-timing-function:cubic-bezier(.6,0,.8,.4)}%s,100%%{transform:translateX(320px)}}'%(pct(a),pct(b),pct(c),pct(d)))
    # pump on whole svg group
    p0=2.30
    seq=[(0,0,0),(p0,0,0),(p0+0.15,-14,-2),(p0+0.30,12,1.5),(p0+0.45,-12,-1.5),(p0+0.60,10,1),(p0+0.75,-6,-.6),(p0+0.90,0,0),(T,0,0)]
    k_.append('@keyframes hsPump{'+''.join('%s{transform:translateY(%gpx) rotate(%gdeg)}'%(pct(t),y,r) for t,y,r in seq)+'}')
    return k_,anims
def frame_at(t):
    # python evaluation for previews
    vis=[]
    for k in NS:
        for a,b in windows(k):
            if a<=t<b: vis.append(k)
    s=''
    for k in DK:
        if k in vis:
            tx=0
            if k==18:
                a,b=SLIDE_IN;c,d=SLIDE_OUT
                if t<a: tx=320
                elif t<b:
                    u=(t-a)/(b-a);u=1-(1-u)**3;tx=320*(1-u)
                elif t<c: tx=0
                elif t<d:
                    u=(t-c)/(d-c);tx=320*u**3
                else: tx=320
            s+='<g transform="translate(%g 0)">%s</g>'%(tx,layer_svg(Dfull[k],data[k][4][1]))
    # light
    lw=[(LIGHT[0][0],FWD[29]),(REV[28],SLIDE_OUT[0]+0.25)]
    if any(a<=t<b for a,b in lw):
        pts=[(0,-200,330,-12)]+list(LIGHT)+LREV+[(T,-200,330,-12)]
        for i in range(len(pts)-1):
            if pts[i][0]<=t<pts[i+1][0]:
                u=(t-pts[i][0])/(pts[i+1][0]-pts[i][0]);v=[pts[i][j]+(pts[i+1][j]-pts[i][j])*u for j in (1,2,3)];break
        s+='<g transform="translate(%g %g) rotate(%g %g %g)">%s</g>'%(v[0],v[1],v[2],LC[0],LC[1],layer_svg(P5,data[28][4][2]))
    for k in RO:
        if k in vis:
            f,lab,D,P,cr=data[k];s+=layer_svg(D,cr[1])+layer_svg(P,cr[2])
    # pump
    p0=2.30;seq=[(0,0,0),(p0,0,0),(p0+0.15,-14,-2),(p0+0.30,12,1.5),(p0+0.45,-12,-1.5),(p0+0.60,10,1),(p0+0.75,-6,-.6),(p0+0.90,0,0),(T,0,0)]
    y=r=0
    for i in range(len(seq)-1):
        if seq[i][0]<=t<seq[i+1][0]:
            u=(t-seq[i][0])/(seq[i+1][0]-seq[i][0]);u=0.5-0.5*np.cos(np.pi*u);y=seq[i][1]+(seq[i+1][1]-seq[i][1])*u;r=seq[i][2]+(seq[i+1][2]-seq[i][2])*u;break
    st='<style>.f{fill:%s;fill-rule:evenodd;stroke:%s;stroke-width:15px;stroke-linejoin:round;paint-order:stroke}.c{fill:none;stroke:%s;stroke-width:5px;stroke-linecap:round;stroke-linejoin:round}</style>'%(IV,K,K)
    return st+'<g transform="translate(0 %g) rotate(%g 256 300)">%s</g>'%(y,r,s)
if __name__=='__main__':
    import pickle
    body=svg_body();print('svg body bytes',len(body))
    open('/tmp/hv/hs_body.svg','w').write(body)
