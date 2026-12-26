"""Draws the Coyote Pelt and the Straw doll into source/data/item_art.js.

    python emblems/items/make_items.py PELT_PHOTO.jpg OUT_FOLDER          previews only
    python emblems/items/make_items.py PELT_PHOTO.jpg OUT_FOLDER --write  previews, and saves both into the sheet

Pelt: traced from a photo of a real coyote skin (see CREDITS.md). The photo is not in the repo.
Doll: straw bundles bound with cord, built the way real straw figures are. Drawn strand by strand, no photo pixels.
Everything runs in the test browser, so nothing extra has to be installed.
"""
import base64, pathlib, re, sys
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent.parent
PELT = r"""async (src)=>{
const im=new Image();im.src=src;await im.decode();const W=600,H=Math.round(im.height*W/im.width);
const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,W,H);
const d=g.getImageData(0,0,W,H).data,N=W*H,sx=W/960;
const blur=(a,r)=>{let o=Float32Array.from(a);for(let k=0;k<2;k++){const t=new Float32Array(N);for(let y=0;y<H;y++){let s=0;for(let x=-r;x<=r;x++)s+=o[y*W+Math.min(W-1,Math.max(0,x))];for(let x=0;x<W;x++){t[y*W+x]=s/(2*r+1);s+=o[y*W+Math.min(W-1,x+r+1)]-o[y*W+Math.max(0,x-r)]}}
 for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(H-1,Math.max(0,y))*W+x];for(let y=0;y<H;y++){o[y*W+x]=s/(2*r+1);s+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}}return o};
const Rr=new Float32Array(N),Gg=new Float32Array(N),Bb=new Float32Array(N);for(let i=0;i<N;i++){Rr[i]=d[i*4];Gg[i]=d[i*4+1];Bb[i]=d[i*4+2]}
const r1=blur(Rr,1),b1=blur(Bb,1),g1=blur(Gg,1);
/* the backdrop is blue, the skin is not */
let m=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;m[i]=(b1[i]-r1[i]<44&&x>111*sx&&!(y>1555*sx&&x<366*sx))?1:0}
m=blur(m,2);const bin=new Uint8Array(N);for(let i=0;i<N;i++)bin[i]=m[i]>.5?1:0;
const flood=(val,seed)=>{const seen=new Uint8Array(N),q=[];seed.forEach(i=>{if(bin[i]===val&&!seen[i]){seen[i]=1;q.push(i)}});while(q.length){const i=q.pop(),x=i%W;[[i-1,x>0],[i+1,x<W-1],[i-W,i>=W],[i+W,i<N-W]].forEach(([j,ok])=>{if(ok&&!seen[j]&&bin[j]===val){seen[j]=1;q.push(j)}})}return seen};
const body=flood(1,[Math.round(900*sx)*W+Math.round(460*sx)]);for(let i=0;i<N;i++)bin[i]=body[i];
const edge=[];for(let x=0;x<W;x++)edge.push(x,(H-1)*W+x);for(let y=0;y<H;y++)edge.push(y*W,y*W+W-1);const out=flood(0,edge);
const A=new Float32Array(N);for(let i=0;i<N;i++)A[i]=out[i]?0:1;
const soft=blur(A,1);let x0=W,x1=0,y0=H,y1=0;for(let i=0;i<N;i++)if(A[i]){const x=i%W,y=(i/W)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
/* fur tone from the photo, recolored to the sheet's browns and creams */
const L=new Float32Array(N),K=new Float32Array(N);for(let i=0;i<N;i++){L[i]=(.35*Rr[i]+.55*Gg[i]+.1*Bb[i])*A[i]+150*(1-A[i]);K[i]=(Rr[i]-Bb[i])*A[i]}
const L1=blur(L,1),L4=blur(L,5),K4=blur(K,4),wide=blur(A,13),mid=blur(A,5);
const stops=[[0,[30,17,12]],[.22,[74,46,28]],[.45,[134,96,60]],[.66,[190,154,106]],[.84,[232,209,166]],[1,[250,238,210]]];
const ramp=t=>{t=Math.min(1,Math.max(0,t));for(let k=1;k<stops.length;k++)if(t<=stops[k][0]){const a=stops[k-1],b=stops[k],u=(t-a[0])/(b[0]-a[0]);return a[1].map((v,j)=>v+(b[1][j]-v)*u)}return stops[5][1]};
const h=new Float32Array(N);for(let i=0;i<N;i++)h[i]=wide[i]*26+mid[i]*12+(L1[i]-L4[i])*.10;
const o=g.createImageData(W,H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(soft[i]<=.01)continue;
 let t=((L4[i]+(L1[i]-L4[i])*1.25)-38)/178;t=.55+(t-.5)*1.1;let col=ramp(t);const w=Math.min(1,Math.max(0,(K4[i]-6)/46));const or=[196,112,44].map(v=>v*(.45+.75*t));col=col.map((v,j)=>v*(1-w*.72)+or[j]*w*.72);
 const nx=h[i-1]-h[i+1],ny=h[i-W]-h[i+W],len=Math.hypot(nx,ny,1.5),li=(nx*-.55+ny*-.62+1.5*.56)/len;const s=.62+.62*li+Math.pow(Math.max(0,li),14)*.22;
 const rim=.62+.38*Math.min(1,Math.max(0,(mid[i]-.5)/.4));for(let j=0;j<3;j++)o.data[i*4+j]=Math.min(255,col[j]*s*rim);o.data[i*4+3]=Math.min(1,Math.max(0,(soft[i]-.18)/.55))*255}
g.putImageData(o,0,0);const pw=x1-x0+1,ph=y1-y0+1,f=document.createElement('canvas'),k=504/ph;f.height=512;f.width=Math.round(pw*k)+8;const q=f.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,x0,y0,pw,ph,4,4,pw*k,504);
return [f.toDataURL('image/webp',.9),f.width,f.height]}"""
DOLL = r"""async ()=>{
const S=2,W=256,H=512,c=document.createElement('canvas');c.width=W*S;c.height=H*S;const g=c.getContext('2d');g.scale(S,S);g.lineCap='round';g.lineJoin='round';
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=a=>'rgb('+a.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join()+')';
const bez=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
const nor=(p,t)=>{const a=bez(p,Math.max(0,t-.01)),b=bez(p,Math.min(1,t+.01)),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l]};
const width=(w,t)=>{const k=t*(w.length-1),i=Math.min(w.length-2,k|0),u=k-i,s=u*u*(3-2*u);return w[i]+(w[i+1]-w[i])*s};
/* one bundle of straw: strands laid side by side, lit from the top left, darker where the bundle turns away */
function bundle(p,w,n,o){o=o||{};const pts=(q,j)=>{const a=[];const e=1+(j||0);for(let t=0;t<=1.0001;t+=.04){const T=Math.min(1,t*e),b=bez(p,Math.min(1,T)),v=nor(p,Math.min(1,T)),r=width(w,Math.min(1,T));a.push([b[0]+v[0]*r*q,b[1]+v[1]*r*q])}return a};
 const draw=(a,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();a.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
 for(let i=0;i<=16;i++)draw(pts(-1+i/8),'#2a1809',9);
 for(let i=0;i<=16;i++)draw(pts((-1+i/8)*.94),'#7c5424',7);
 const ord=[...Array(n).keys()].sort(()=>rnd()-.5);for(const i of ord){const q=(-1+2*(i+.5)/n)*.97+(rnd()-.5)*.06,v=nor(p,.5),lx=-(v[0]*.62+v[1]*.5)*q,li=Math.sqrt(Math.max(0,1-q*q*.92))*.72+lx*.42+(rnd()-.5)*.26;
  const base=mix([104,66,26],[246,212,128],Math.max(0,Math.min(1,li+.12)));const a=pts(q,(o.fray||0)*(rnd()-.8));draw(a,'rgba(52,29,10,.6)',3.3);draw(a,rgb(base),2.3);draw(a.map(z=>[z[0]-.5,z[1]-.4]),'rgba(255,240,190,'+(.1+.34*Math.max(0,li)).toFixed(2)+')',.7)}}
/* loose ends past the last binding */
function brush(p,w,len,n){const e=bez(p,1),v=nor(p,1),d=[v[1],-v[0]];for(let i=0;i<n;i++){const q=-1+2*(i+rnd())/n,L=len*(.62+rnd()*.5),x=e[0]+v[0]*w*q,y=e[1]+v[1]*w*q,sp=q*w*.55;const li=.5+Math.sqrt(1-Math.min(1,q*q))*.35-q*.12+(rnd()-.5)*.3;
 g.lineWidth=3.4;g.strokeStyle='#38200b';const X=x+d[0]*L+v[0]*sp,Y=y+d[1]*L+v[1]*sp;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();g.lineWidth=2.2;g.strokeStyle=rgb(mix([118,76,30],[248,216,136],Math.max(0,Math.min(1,li))));g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}}
/* twisted cord around a bundle */
function cord(p,t,w,th,col){const b=bez(p,t),v=nor(p,t),d=[v[1],-v[0]];const at=q=>[b[0]+v[0]*w*q+d[0]*(1-q*q)*th*.9,b[1]+v[1]*w*q+d[1]*(1-q*q)*th*.9];
 g.lineWidth=th+3;g.strokeStyle='#1d0f05';g.beginPath();for(let q=-1.03;q<=1.04;q+=.1){const a=at(q);q<-1?g.moveTo(...a):g.lineTo(...a)}g.stroke();g.lineWidth=th;g.strokeStyle=col[0];g.stroke();
 const n=Math.max(5,Math.round(w*2/(th*.95)));for(let i=0;i<n;i++){const q=-1+2*(i+.5)/n,a=at(q);g.lineWidth=th*.42;g.strokeStyle=rgb(mix(col[1],col[2],Math.max(0,.85-Math.abs(q+.25)*.9)));g.beginPath();g.moveTo(a[0]-v[0]*th*.36-d[0]*th*.34,a[1]-v[1]*th*.36-d[1]*th*.34);g.lineTo(a[0]+v[0]*th*.36+d[0]*th*.34,a[1]+v[1]*th*.36+d[1]*th*.34);g.stroke()}}
const TW=['#7a4c20',[96,58,24],[214,164,92]];
function horn(sx){const f=x=>128+sx*x;const path=k=>{g.beginPath();g.moveTo(f(20),62);g.bezierCurveTo(f(34),52,f(58),44,f(54),10);g.bezierCurveTo(f(50),30,f(38),36,f(12),42);g.closePath()};
 path();g.lineWidth=5;g.strokeStyle='#120807';g.stroke();const G=g.createLinearGradient(f(14),60,f(56),10);G.addColorStop(0,'#2a1614');G.addColorStop(.6,'#5c342e');G.addColorStop(1,'#a9786a');g.fillStyle=G;g.fill();
 g.save();path();g.clip();for(let i=0;i<7;i++){g.lineWidth=1.6;g.strokeStyle='rgba(16,6,5,.6)';g.beginPath();g.moveTo(f(16+i*7),34-i*4);g.quadraticCurveTo(f(26+i*6),50-i*5,f(32+i*6),62-i*6);g.stroke()}g.lineWidth=2.4;g.strokeStyle='rgba(255,220,200,.4)';g.beginPath();g.moveTo(f(16),45);g.bezierCurveTo(f(36),38,f(49),34,f(53),16);g.stroke();g.restore()}
/* tail, behind everything */
const tail=[[150,330],[206,346],[232,404],[204,440]];bundle(tail,[7,6,5,4],6);[.25,.5,.75].forEach(t=>cord(tail,t,7,3.4,TW));
g.beginPath();g.moveTo(204,434);g.lineTo(188,452);g.lineTo(200,452);g.lineTo(196,474);g.lineTo(220,448);g.lineTo(209,446);g.closePath();g.lineWidth=4;g.strokeStyle='#1a0806';g.stroke();g.fillStyle='#9c2432';g.fill();
/* arms */
const la=[[104,150],[78,172],[54,206],[40,250]],ra=[[152,150],[178,172],[202,206],[216,250]];
[[la],[ra]].forEach(([p])=>{bundle(p,[15,16,14,12],13);brush(p,12,26,15);cord(p,.93,13,5,TW);cord(p,.52,16,4.6,TW)});
/* legs */
const ll=[[108,308],[104,350],[98,390],[92,440]],rl=[[148,308],[152,350],[158,390],[164,440]];
[[ll],[rl]].forEach(([p])=>{bundle(p,[21,21,19,20],17);brush(p,21,44,24);cord(p,.94,21,6,TW);cord(p,.5,21,5,TW)});
/* body and head */
const bo=[[128,138],[128,190],[128,250],[128,326]];bundle(bo,[27,37,35,41],26);
const he=[[128,42],[128,70],[128,100],[128,138]];horn(-1);horn(1);bundle(he,[17,35,35,24],24);
/* top knot */
for(let i=0;i<15;i++){const q=-1+2*i/14;g.lineWidth=3.2;g.strokeStyle='#38200b';g.beginPath();g.moveTo(128+q*13,46);g.lineTo(128+q*23+(rnd()-.5)*4,22+Math.abs(q)*8+rnd()*6);g.stroke();g.lineWidth=2.1;g.strokeStyle=rgb(mix([150,100,44],[250,220,142],rnd()*.7+.15));g.stroke()}
cord(he,.06,18,5.5,TW);
/* a scrap of his crimson robe, belted */
const cloth=()=>{g.beginPath();g.moveTo(94,148);g.quadraticCurveTo(128,162,162,148);g.bezierCurveTo(172,200,172,262,182,344);g.lineTo(168,338);g.lineTo(158,352);g.lineTo(144,342);g.lineTo(130,356);g.lineTo(114,343);g.lineTo(100,353);g.lineTo(88,338);g.lineTo(74,345);g.bezierCurveTo(84,262,84,200,94,148);g.closePath()};
cloth();g.lineWidth=5;g.strokeStyle='#1a0408';g.stroke();const G=g.createLinearGradient(74,150,184,350);G.addColorStop(0,'#c23a50');G.addColorStop(.45,'#8f1f33');G.addColorStop(1,'#4a0c18');g.fillStyle=G;g.fill();
g.save();cloth();g.clip();for(let i=0;i<2600;i++){const x=70+rnd()*116,y=146+rnd()*212;g.strokeStyle=rnd()<.5?'rgba(255,150,150,.11)':'rgba(30,0,6,.17)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()<.5?4:0),y+(rnd()<.5?0:4));g.stroke()}
[[104,-6],[122,-2],[142,3],[158,8]].forEach(([x,k])=>{g.lineWidth=5;g.strokeStyle='rgba(30,0,8,.38)';g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x+k,300,x+k*1.8,352);g.stroke();g.lineWidth=2;g.strokeStyle='rgba(255,160,160,.26)';g.beginPath();g.moveTo(x-5,256);g.quadraticCurveTo(x+k-5,300,x+k*1.8-5,352);g.stroke()});
g.lineWidth=5;g.strokeStyle='rgba(255,170,170,.35)';g.beginPath();g.moveTo(94,152);g.bezierCurveTo(86,200,86,262,77,342);g.stroke();g.lineWidth=9;g.strokeStyle='rgba(20,0,4,.35)';g.beginPath();g.moveTo(166,150);g.bezierCurveTo(174,200,174,262,184,344);g.stroke();g.restore();
const gold=(d,w)=>{const p=new Path2D(d);g.lineWidth=w+3;g.strokeStyle='#3a2208';g.stroke(p);g.lineWidth=w;g.strokeStyle='#c8973a';g.stroke(p);g.lineWidth=w*.35;g.strokeStyle='#ffe9a8';g.save();g.translate(-.6,-.8);g.stroke(p);g.restore()};
gold('M96 152 Q128 166 160 152',4);cord(bo,.56,43,8,['#b8862c',[120,78,22],[255,232,158]]);
cord(he,.97,25,7,TW);
/* ember eyes and a stitched mouth */
[[113,88],[143,88]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,8,0,7);g.fillStyle='#170806';g.fill();const E=g.createRadialGradient(x-1.5,y-2,0,x,y,6.4);E.addColorStop(0,'#fff3b8');E.addColorStop(.4,'#ffb13a');E.addColorStop(1,'#c23a10');g.beginPath();g.arc(x,y,6,0,7);g.fillStyle=E;g.fill()});
g.lineWidth=3;g.strokeStyle='#2a1208';g.beginPath();g.moveTo(114,112);g.quadraticCurveTo(128,120,142,111);g.stroke();[118,125,132,139].forEach(x=>{g.lineWidth=2.4;g.beginPath();g.moveTo(x,110);g.lineTo(x-1,120);g.stroke()});
const f=document.createElement('canvas');f.width=W;f.height=H;const q=f.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,W,H);return [f.toDataURL('image/webp',.9),W,H]}"""
def main():
    photo, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    src = "data:image/jpeg;base64," + base64.b64encode(photo.read_bytes()).decode()
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        art = {"pelt": pg.evaluate(PELT, src), "sdoll": pg.evaluate(DOLL)}
        b.close()
    for k, (url, w, h) in art.items():
        (out / (k + ".webp")).write_bytes(base64.b64decode(url.split(",")[1])); print(k, w, h, len(url))
    if "--write" in sys.argv:
        F = R / "source" / "data" / "item_art.js"; s = F.read_text("utf-8")
        for k, (url, w, h) in art.items():
            s = re.sub(r',"%s":\["[^"]*",\d+,\d+\]' % k, "", s)
            i = s.index(',"waterskin":'); s = s[:i] + ',"%s":["%s",%d,%d]' % (k, url.split(",")[1], w, h) + s[i:]
        F.write_text(s, encoding="utf-8", newline="\n"); print("written to", F.name)
main()
