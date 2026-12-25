import sys,json,re,subprocess,cv2,numpy as np;sys.path.insert(0,'/tmp/sd')
import b4 as B
BS=0.5
HS=json.load(open('/tmp/hv/hs_out.json'))['svg']
def grp(cls):
    i=HS.find('class="hf %s"'%cls);j=HS.find('<g class="hf ',i+10)
    g=HS[i-3:j] if j>0 else HS[i-3:]
    return re.findall(r'<path class="(\w+)" d="([^"]+)"',g)
HOFF=(0,-20)   # place the Persuasion hand over the fist position
def raw_paths(cls):
    return '<g transform="translate(%d %d)">'%HOFF+''.join('<path class="%s" d="%s"/>'%(c,d) for c,d in grp(cls))+'</g>'
def rmask(cls):
    ds=[d for c,d in grp(cls) if c=='f']
    svg='<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 512 512"><rect width="512" height="512"/><g transform="translate(%d %d)">'%(B.SZ,B.SZ,*HOFF)+''.join('<path fill="#fff" fill-rule="evenodd" d="%s"/>'%x for x in ds)+'</g></svg>'
    open('/tmp/sd/_h.svg','w').write(svg);subprocess.run(['rsvg-convert','/tmp/sd/_h.svg','-o','/tmp/sd/_h.png'],check=True)
    return (cv2.imread('/tmp/sd/_h.png',0)>127).astype(np.uint8)
APP=['hd18','hd18h','hd20','hd20h','hd22','hd22h','hd24','hd24h','hd26']
Bf=['500','520','540','560']
NECK={n:B.HC[n] for n in Bf};REST=NECK['500']
DRAW=[];NK=[]
for c in APP: DRAW.append(raw_paths(c));NK.append(REST)
S26=B.sdf(B.warp(np.zeros((10,10))) if False else rmask('hd26'))
NOSEAM=np.full((B.SZ,B.SZ),250,np.float32)
for u in (0.25,0.5,0.75):
    DRAW.append(B.draw(S26*(1-u)+B.RAW['500'][0]*u,NOSEAM));NK.append(REST)
for i,n in enumerate(Bf):
    DRAW.append(B.draw(*B.RAW[n]));NK.append(NECK[n])
    if i+1<len(Bf):
        m=Bf[i+1];DRAW.append(B.draw((B.RAW[n][0]+B.RAW[m][0])/2,B.RAW[n][1]));NK.append(((NECK[n][0]+NECK[m][0])/2,(NECK[n][1]+NECK[m][1])/2))
N=len(DRAW)
T=3.6
TS=[0.55+0.07*i for i in range(9)]+[1.17,1.22,1.27]+[1.32+0.065*j for j in range(7)]
assert len(TS)==N,(len(TS),N)
T_IN0,T_IN1=0.55,0.98
T_L0,T_L1=2.25,2.95
def ndelta(i):
    nx,ny=NK[i];return (B.s*(nx-REST[0]),B.s*(ny-REST[1]))
def bag_svg():
    return '<path class="f" d="%s"/><path class="mk" d="%s"/>'%(B.bag_d(BS,*REST),B.mark_d(BS,*REST))
GX,GY=B.icon(*REST)
def ease_out(u): return 1-(1-u)**3
def ease_in(u): return u**2.2
def kf_hand():
    P=[(0,(320,0)),(T_IN0,(320,0))]
    for j in range(1,9):
        u=j/8;e=ease_out(u);P.append((T_IN0+(T_IN1-T_IN0)*u,(320*(1-e),0)))
    P.append((T,(0,0)));return P
def kf_bag():
    P=[(0,(0,0,0.78,0)),(0.28,(0,0,1.0,1)),(TS[12],(0,0,1.0,1))]
    for i in range(13,N): P.append((TS[i],ndelta(i)+(1.0,1)))
    P.append((T,ndelta(N-1)+(1.0,1)));return P
def kf_lift():
    P=[(0,(0,0,0)),(T_L0,(0,0,0))]
    for j in range(1,9):
        u=j/8;e=ease_in(u);P.append((T_L0+(T_L1-T_L0)*u,(260*e,-330*e,8*e)))
    P.append((T,(260,-330,8)));return P
def wins(i):
    a=T_IN0 if i==0 else TS[i];b=TS[i+1] if i+1<N else T
    return [(a,b)]
def pct(t): return '%.2f%%'%(100*t/T)
def kfs():
    k=[];an=[]
    for i in range(N):
        (a,b),=wins(i)
        if b<T: k.append('@keyframes sbF%d{0%%{opacity:0}%s{opacity:1}%s{opacity:0}100%%{opacity:0}}'%(i,pct(a),pct(b)))
        else: k.append('@keyframes sbF%d{0%%{opacity:0}%s{opacity:1}100%%{opacity:1}}'%(i,pct(a)))
        an.append(('.sd%d'%i,'sbF%d'%i,'step-end'))
    k.append('@keyframes sbBag{'+''.join('%s{transform:translate(%.1fpx,%.1fpx) scale(%.3f);opacity:%d}'%(pct(t),x,y,sc,o) for t,(x,y,sc,o) in kf_bag())+'}');an.append(('.sB','sbBag','linear'))
    k.append('@keyframes sbHand{'+''.join('%s{transform:translate(%.1fpx,%.1fpx)}'%(pct(t),x,y) for t,(x,y) in kf_hand())+'}');an.append(('.sH','sbHand','linear'))
    k.append('@keyframes sbLift{'+''.join('%s{transform:translate(%.1fpx,%.1fpx) rotate(%.2fdeg)}'%(pct(t),x,y,r) for t,(x,y,r) in kf_lift())+'}');an.append(('.sL','sbLift','linear'))
    return k,an
def interp(P,t):
    for i in range(len(P)-1):
        if P[i][0]<=t<=P[i+1][0]:
            u=(t-P[i][0])/max(1e-9,P[i+1][0]-P[i][0]);a,b=np.array(P[i][1],float),np.array(P[i+1][1],float);return a+(b-a)*u
    return np.array(P[-1][1],float)
def body():
    s='<g class="sL"><g class="sB">'+bag_svg()+'</g><g class="sH">'
    s+=''.join('<g class="sd sd%d">%s</g>'%(i,DRAW[i]) for i in range(N))
    return s+'</g></g>'
def at_time(t):
    bx,by,sc,o=interp(kf_bag(),t);hx,hy=interp(kf_hand(),t);lx,ly,lr=interp(kf_lift(),t)
    vis=[i for i in range(N) if any(a<=t<b for a,b in wins(i))]
    s='<g transform="translate(%.1f %.1f) rotate(%.2f %.1f %.1f)">'%(lx,ly,lr,GX,GY)
    if o>0: s+='<g transform="translate(%.1f %.1f) translate(%.1f %.1f) scale(%.3f) translate(%.1f %.1f)">%s</g>'%(bx,by,GX,GY,sc,-GX,-GY,bag_svg())
    s+='<g transform="translate(%.1f %.1f)">%s</g>'%(hx,hy,''.join(DRAW[i] for i in vis))
    return s+'</g>'
