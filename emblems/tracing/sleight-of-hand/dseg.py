import cv2,numpy as np
NAMES=['045','060','500','520','540','560']
def fill(m,maxa=None):
    H,W=m.shape;inv=(1-m).astype(np.uint8);nl,lb,st,_=cv2.connectedComponentsWithStats(inv);m=m.copy()
    for i in range(1,nl):
        x,y,w,hh,ar=st[i]
        if x>0 and y>0 and x+w<W and y+hh<H and (maxa is None or ar<maxa): m[lb==i]=1
    return m
def mask(n):
    f=cv2.imread('/tmp/sd/f/%s.png'%n)
    lab=cv2.cvtColor(cv2.GaussianBlur(f,(5,5),0),cv2.COLOR_BGR2LAB).astype(int);L,a,b=lab[...,0],lab[...,1],lab[...,2]
    m=((b>136)&(a>139)&(L<212)&(L>40)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    nl,lb,st,_=cv2.connectedComponentsWithStats(m);best=max(range(1,nl),key=lambda i:st[i,4])
    return f,fill((lb==best).astype(np.uint8),400)
if __name__=='__main__':
    out=[]
    for n in NAMES:
        f,m=mask(n);o=f.copy();cs,_=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);cv2.drawContours(o,cs,-1,(0,180,0),2)
        cv2.putText(o,n,(8,30),0,1,(0,0,255),2);out.append(cv2.resize(o,(368,256)))
    cv2.imwrite('/tmp/sd/seg/m.png',np.vstack([np.hstack(out[:3]),np.hstack(out[3:])]))
