import sys,numpy as np
sys.path.insert(0,'/tmp/ar2')
import abuild2 as A
T=2.0;T0=0.05
R1=0.9*25;RF=4.5/0.62
P_TO=13.0;P_LD=17.5;P_END=26.0
X0,XTO,XLD,XEND=-70,138,382,640
t_to=T0+P_TO/R1;t_ld=t_to+(P_LD-P_TO)/RF;t_end=t_ld+(P_END-P_LD)/R1
YRUN=A.GY-(503-A.AY)*A.s;APEX=64
def phase(t):
    if t<T0: return None
    if t<t_to: return (t-T0)*R1
    if t<t_ld: return P_TO+(t-t_to)*RF
    if t<t_end: return P_LD+(t-t_ld)*R1
    return None
def pos(t):
    if t<=t_to: x=X0+(XTO-X0)*max(0,t-T0)/(t_to-T0);y=YRUN
    elif t<=t_ld:
        u=(t-t_to)/(t_ld-t_to);x=XTO+(XLD-XTO)*u;y=YRUN-4*APEX*u*(1-u)
    else:
        u=min(1,(t-t_ld)/(t_end-t_ld));x=XLD+(XEND-XLD)*u;y=YRUN
    return x,y
# distinct pose samples
def qstep(p): return 0.25 if P_TO<=p<P_LD else 0.5
PS=[];p=0.0
while p<=P_END+1e-6:
    PS.append(round(p,3));p+=qstep(p)
def pose_index(p):
    return int(np.argmin([abs(q-p) for q in PS]))
def windows():
    W={i:[] for i in range(len(PS))};cur=None;start=None
    ts=np.arange(0,T,1/120)
    for t in ts:
        p=phase(t);i=None if p is None else pose_index(p)
        if i!=cur:
            if cur is not None: W[cur].append((start,t))
            cur=i;start=t
    if cur is not None: W[cur].append((start,T))
    return W
def body():
    s='<g class="ld">%s</g>'%LEDGES
    s+='<g class="rw">'
    for i,p in enumerate(PS): s+='<g class="rj rj%d"><path class="f" d="%s"/></g>'%(i,A.path_for(p))
    return s+'</g>'
LEDGES='<path class="f" d="M-20 350H176q8 0 12 8l8 22q3 10-4 18l-14 20q-5 7 2 14l10 12q6 8 0 16V560H-20Z M520 350H338q-8 0-12 8l-8 22q-3 10 4 18l14 20q5 7-2 14l-10 12q-6 8 0 16V560H520Z"/>'
def pct(t): return '%.2f%%'%(100*t/T)
def kfs():
    W=windows();k_=[];an=[]
    for i,ws in W.items():
        if not ws: continue
        pts=[(0,0)]
        for a,b in ws: pts+=[(a,1),(b,0)]
        pts=sorted(pts)
        k_.append('@keyframes atR%d{%s100%%{opacity:0}}'%(i,''.join('%s{opacity:%d}'%(pct(t),v) for t,v in pts)));an.append(('.rj%d'%i,'atR%d'%i,'step-end'))
    pts=[(t,)+pos(t) for t in np.arange(0,T+1e-9,1/30)]
    k_.append('@keyframes atRw{'+''.join('%s{transform:translate(%.1fpx,%.1fpx)}'%(pct(t),x,y) for t,x,y in pts)+'}');an.append(('.rw','atRw','linear'))
    return k_,an
def at_time(t):
    p=phase(t);s=LEDGES
    if p is not None:
        x,y=pos(t);s+='<g transform="translate(%.1f %.1f)"><path class="f" d="%s"/></g>'%(x,y,A.path_for(PS[pose_index(p)]))
    return s
