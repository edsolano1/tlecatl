import cv2,numpy as np
N=27
def mask(k):
    h=(cv2.imread('/tmp/ar2/f/h%02d.png'%k,0)>127).astype(np.uint8)
    f=cv2.imread('/tmp/ar2/f/%02d.png'%k);L=cv2.cvtColor(f,cv2.COLOR_BGR2LAB)[...,0]
    reg=cv2.dilate(h,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
    dark=((L<60)&(reg==1)).astype(np.uint8)
    ys,xs=np.where(h)
    if len(ys):
        cy=int(ys.min()+0.55*(ys.max()-ys.min()));dark[:cy]=0
    nl0,lb0,st0,_=cv2.connectedComponentsWithStats(dark)
    for i in range(1,nl0):
        if st0[i,3]>0.6*dark.shape[0]: dark[lb0==i]=0
    m=h|dark
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    ys,xs=np.where(h)
    if len(ys):
        cy=int(ys.min()+0.6*(ys.max()-ys.min()))
        cl=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
        m[cy:]=cl[cy:]
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    nl,lb,st,_=cv2.connectedComponentsWithStats(m)
    if nl>1: b=1+np.argmax(st[1:,4]);m=(lb==b).astype(np.uint8)
    ys,xs=np.where(m)
    if len(ys):
        cut=int(ys.min()+0.30*(ys.max()-ys.min()))
        top=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
        m[:cut]=top[:cut]
        nl,lb,st,_=cv2.connectedComponentsWithStats(m)
        if nl>1: b=1+np.argmax(st[1:,4]);m=(lb==b).astype(np.uint8)
    inv=(1-m).astype(np.uint8);nl,lb,st,_=cv2.connectedComponentsWithStats(inv)
    H,W=m.shape
    for i in range(1,nl):
        x,y,w,hh,ar=st[i]
        if x>0 and y>0 and x+w<W and y+hh<H and ar<200: m[lb==i]=1
    return m
def anchor(m):
    e=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))
    nl,lb,st,cen=cv2.connectedComponentsWithStats(e)
    b=1+np.argmax(st[1:,4]);return cen[b]
C=640
def body(k):
    m=mask(k);ax,ay=anchor(m)
    M=np.float32([[1,0,C/2-ax],[0,1,C*0.42-ay]])
    return cv2.warpAffine(m,M,(C,C),flags=cv2.INTER_NEAREST),(ax,ay)
if __name__=='__main__':
    B=[body(k)[0] for k in range(N)]
    for a in (3,4,5,6):
        r=[]
        for b in range(a+12,N):
            i=(B[a]&B[b]).sum()/max(1,(B[a]|B[b]).sum());r.append((round(i,3),b))
        print(a,sorted(r)[-3:])
    # stance foot motion: lowest point x per frame in body coords
    for k in range(N):
        ys,xs=np.where(B[k]);low=ys.max();lx=xs[ys>=low-3].mean();print(k,low,round(lx,1),[round(v) for v in body(k)[1]])

def details(k):
    f=cv2.imread('/tmp/ar2/f/%02d.png'%k);lab=cv2.cvtColor(f,cv2.COLOR_BGR2LAB).astype(int)
    m=mask(k);L,a,b=lab[...,0],lab[...,1],lab[...,2]
    skin=((a>138)&(L>70)&(m==1)).astype(np.uint8)
    blue=((b<118)&(L>25)&(L<140)&(m==1)).astype(np.uint8)
    out=np.zeros_like(m)
    for r in (skin,blue):
        r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
        nl,lb,st,_=cv2.connectedComponentsWithStats(r)
        for i in range(1,nl):
            if st[i,4]<40: r[lb==i]=0
        g=cv2.morphologyEx(r,cv2.MORPH_GRADIENT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
        out|=g
    e=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    return out&e
def body_det(k):
    m=mask(k);ax,ay=anchor(m);M=np.float32([[1,0,C/2-ax],[0,1,C*0.42-ay]])
    return cv2.warpAffine(details(k),M,(C,C),flags=cv2.INTER_NEAREST)
