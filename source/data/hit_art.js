/* What each kind of damage does to the heart. Readable, edit it here.
   HITART(canvas, type, x, y, size, power) returns {end, draw(seconds)}. draw is exact: the same second always gives the same picture,
   so it plays once, stops on its last picture and holds still there. With reduced motion only that last picture is drawn.
   Everything is measured in the heart's own units: 0,0 is its middle and it reaches 224 each way. */
var HITART=(function(){
  var HP=new Path2D("M224.25-99.6c0 161.2-224.25 324.4-224.25 324.4S-224.25 61.600-224.25-99.600c0-91.400 70.600-125.100 107.800-125.100C-38.800-224.700 0-159 0-159s38.800-65.700 116.500-65.700c37.100 0 107.750 33.700 107.750 125.100z"),PI=Math.PI,TAU=PI*2;
  function rng(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
  function cl(v){return v<0?0:v>1?1:v}
  function q(t,a,b){return cl((t-a)/(b-a))}
  function out(v){return 1-Math.pow(1-v,3)}
  function ease(v){return v*v*(3-2*v)}
  function rgb(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
  function mix(a,b,k){a=rgb(a);b=rgb(b);return "rgb("+a.map(function(v,i){return Math.round(v+(b[i]-v)*k)}).join(",")+")"}
  function al(h,a){return "rgba("+rgb(h).join(",")+","+Math.max(0,a).toFixed(3)+")"}
  var SP={};
  function spr(col){if(SP[col])return SP[col];var s=document.createElement("canvas"),x=s.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);s.width=s.height=64;g.addColorStop(0,al(col,1));g.addColorStop(.35,al(col,.55));g.addColorStop(1,al(col,0));x.fillStyle=g;x.fillRect(0,0,64,64);return SP[col]=s}
  function glow(c,x,y,r,col,a,sy){if(a<=0||r<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(spr(col),x-r,y-r*(sy||1),r*2,r*2*(sy||1));c.globalAlpha=1}
  function lit(c,f){c.save();c.globalCompositeOperation="lighter";f();c.restore()}
  function inHeart(c,f){c.save();c.clip(HP);f();c.restore()}
  /* a stroke that starts and ends in a point, like a blade leaves */
  function sliver(c,x0,y0,x1,y1,w,bow){var dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(x0+x1)/2+nx*(bow||0),my=(y0+y1)/2+ny*(bow||0);c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx+nx*w,my+ny*w,x1,y1);c.quadraticCurveTo(mx-nx*w,my-ny*w,x0,y0);c.fill()}
  function poly(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
  /* part of a broken line, k from 0 to 1 */
  function part(c,p,k){if(p.w)k=(k-p.w)/(1-p.w);var n=p.length/2-1,e=k*n,i;if(k<=0)return;c.beginPath();c.moveTo(p[0],p[1]);for(i=1;i<=n;i++){if(i<=e)c.lineTo(p[i*2],p[i*2+1]);else{var f=e-(i-1);if(f>0)c.lineTo(p[i*2-2]+(p[i*2]-p[i*2-2])*f,p[i*2-1]+(p[i*2+1]-p[i*2-1])*f);break}}c.stroke()}
  function jag(r,x,y,a,len,n,j){var p=[x,y],i,s=len/n;for(i=1;i<=n;i++){a+=(r()-.5)*j;x+=Math.cos(a)*s;y+=Math.sin(a)*s;p.push(x,y)}return p}
  function strike(r,x0,y0,x1,y1,n,j){var p=[x0,y0],i;for(i=1;i<n;i++)p.push(x0+(x1-x0)*i/n+(r()-.5)*j,y0+(y1-y0)*i/n+(r()-.5)*j*.6);p.push(x1,y1);return p}
  function web(r,x,y,n,len){var o=[],i,a0=r()*TAU;for(i=0;i<n;i++){var a=a0+i*TAU/n+(r()-.5)*.5,p=jag(r,x,y,a,len*(.7+r()*.6),6,.9);o.push(p);if(r()<.75){var z=jag(r,p[6],p[7],a+(r()<.5?.9:-.9),len*.4,4,.8);z.w=.5;o.push(z)}}return o}
  function cracks(c,w,k,dark,light,wd){inHeart(c,function(){c.lineJoin="round";c.lineCap="round";if(light){c.strokeStyle=light;c.lineWidth=(wd||9)+5;c.save();c.translate(3,4);w.forEach(function(p){part(c,p,k)});c.restore()}c.strokeStyle=dark;c.lineWidth=wd||9;w.forEach(function(p){part(c,p,k)})})}
  /* bits that fly: where one is at a given second, worked out and never stepped */
  function bits(r,n,f){var o=[];for(var i=0;i<n;i++)o.push(f(r,i));return o}
  var END=9;function fly(c,B,t,f){var o=1-q(t,END-.4,END);if(o>0)B.forEach(function(p){var s=t-p.b;if(s<=0||s>=p.l)return;var d=p.d||2.5,m=(1-Math.exp(-d*s))/d;f(p,p.x+p.vx*m,p.y+p.vy*m+(p.g||0)*s*s/2,(1-s/p.l)*o,s)})}
  function burst(r,n,b,x,y,v,g){return bits(r,n,function(){var a=r()*TAU,w=v*(.35+r()*.9);return {b:b+r()*.05,l:.45+r()*.6,x:x,y:y,vx:Math.cos(a)*w,vy:Math.sin(a)*w,g:g||0,s:r(),a:r()*TAU}})}
  function sparks(c,B,t,col,sz){lit(c,function(){fly(c,B,t,function(p,x,y,k){glow(c,x,y,(sz||16)*(.5+p.s)*(.4+k*.6),p.s>.7?"#ffffff":col,k*1.3)})})}
  function chips(c,B,t,A,sz){fly(c,B,t,function(p,x,y,k,s){var z=(sz||18)*(.4+p.s);c.save();c.globalAlpha=Math.min(1,k*2.5);c.translate(x,y);c.rotate(p.a+s*7*(p.s-.5));c.fillStyle=A[Math.floor(p.s*A.length)%A.length];poly(c,[-z,-z*.4,z*.3,-z,z,z*.5,-z*.3,z]);c.fill();c.restore()})}
  function ring(c,r,w,col,a){if(a<=0||r<=0)return;c.globalAlpha=Math.min(1,a);c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.globalAlpha=1}
  /* the heart itself: lit from the upper left, with a dark rim. o: a b lit and shade colors, rim, gloss 0 to 1 */
  var RED={a:"#ff6b74",b:"#a80f22",rim:"#3a0409",gloss:.55};
  function heart(c,o,k){o=o||RED;var g=c.createRadialGradient(-90,-120,20,0,20,330),A=k==null?o.a:mix(RED.a,o.a,k),B=k==null?o.b:mix(RED.b,o.b,k),R=k==null?o.rim:mix(RED.rim,o.rim,k),gl=k==null?o.gloss:RED.gloss+(o.gloss-RED.gloss)*k;
    g.addColorStop(0,A);g.addColorStop(.45,/^#/.test(A)&&/^#/.test(B)?mix(A,B,.45):A);g.addColorStop(1,B);c.fillStyle=g;c.fill(HP);
    inHeart(c,function(){c.lineWidth=26;c.strokeStyle=R;c.globalAlpha=.55;c.stroke(HP);c.globalAlpha=1;if(gl>0){c.fillStyle="rgba(255,255,255,"+(gl*.6).toFixed(3)+")";c.beginPath();c.ellipse(-122,-138,52,24,-.65,0,TAU);c.fill();c.beginPath();c.ellipse(-172,-78,13,24,.25,0,TAU);c.fill()}});
    c.lineWidth=9;c.lineJoin="round";c.strokeStyle=R;c.stroke(HP)}
  function at(c,x,y,sx,sy,r,f){c.save();c.translate(x,y);c.rotate(r||0);c.scale(sx,sy==null?sx:sy);f();c.restore()}
  /* a knock that dies out */
  function knock(t,a,f){return t<a?0:Math.exp(-(t-a)*7)*Math.cos((t-a)*(f||42))}

  /* each kind: hit is the second it lands, end the last picture, col its light, back its shade behind everything */
  var K={
    slashing:{hit:.1,end:1.3,col:"#ffd9dc",back:"#5c0a10",make:function(r){return {B:burst(r,26,.14,0,0,900,900)}},draw:function(c,t,D,V){
      var C=[[-262,-150,262,142,.08],[-178,-216,282,40,.2],[-282,-52,178,204,.32]],op=out(q(t,.34,.8))*15,nx=-.487,ny=.873;
      [1,-1].forEach(function(s){c.save();c.translate(-nx*op*s+knock(t,.1)*8,-ny*op*s);c.rotate(-s*op*.0016);poly(c,s>0?[-900,-520,900,484,900,-1400,-900,-1400]:[-900,-520,900,484,900,1600,-900,1600]);c.clip();heart(c);
        c.fillStyle="#2a0205";C.slice(1).forEach(function(l){var k=out(q(t,l[4],l[4]+.12));if(k>0)inHeart(c,function(){c.fillStyle="#ff9aa2";c.save();c.translate(3,5);sliver(c,l[0],l[1],l[0]+(l[2]-l[0])*k,l[1]+(l[3]-l[1])*k,15,10);c.restore();c.fillStyle="#2a0205";sliver(c,l[0],l[1],l[0]+(l[2]-l[0])*k,l[1]+(l[3]-l[1])*k,14,10)})});c.restore()});
      chips(c,D.B,t,["#ff5a66","#c4172b","#ff8d95"],15);
      lit(c,function(){C.forEach(function(l){var k=q(t,l[4]-.07,l[4]+.05),f=1-q(t,l[4]+.05,l[4]+.3);if(k<=0||f<=0)return;var X=l[2]-l[0],Y=l[3]-l[1];c.globalAlpha=f;c.fillStyle="#ffe9ea";sliver(c,l[0]-X*.35,l[1]-Y*.35,l[0]+X*(1.35*k),l[1]+Y*(1.35*k),15*f,14);c.globalAlpha=f*.4;c.fillStyle="#ff5a66";sliver(c,l[0]-X*.4,l[1]-Y*.4,l[0]+X*(1.4*k),l[1]+Y*(1.4*k),42*f,14)})})}},

    piercing:{hit:.2,end:1.4,col:"#ffe2c4",back:"#4a0d10",make:function(r){return {B:burst(r,20,.2,-10,10,760,900),W:web(r,16,-6,7,92)}},draw:function(c,t,D,V){
      var k=q(t,0,.2),d=(1-k*k)*(V.w+300),kick=knock(t,.2,30)*22,wob=t<.2?0:Math.exp(-(t-.2)*5)*Math.sin((t-.2)*55)*.07,an=2.62;
      function shaft(from,to,tip){at(c,16+d*.866-kick*.5,-6-d*.5+kick*.3,1,1,an-wob*(tip?-.4:1),function(){
        if(to>from){var g=c.createLinearGradient(0,-9,0,9);g.addColorStop(0,"#e0b27a");g.addColorStop(.5,"#9a6534");g.addColorStop(1,"#4d2c12");c.fillStyle=g;c.fillRect(from,-8,to-from,16)}
        if(tip){var h=c.createLinearGradient(0,-30,0,30);h.addColorStop(0,"#ffffff");h.addColorStop(.5,"#b9c6d2");h.addColorStop(.51,"#7a8895");h.addColorStop(1,"#4a5560");c.fillStyle=h;c.strokeStyle="#1b1f24";c.lineWidth=5;poly(c,[to-6,-29,to+78,0,to-6,29,to+12,0]);c.fill();c.stroke()}
        else [-1,1].forEach(function(s){c.fillStyle=s<0?"#d8404c":"#a3202c";c.strokeStyle="#3a0409";c.lineWidth=4;poly(c,[from+4,s*6,from-26,s*38,from+58,s*38,from+92,s*6]);c.fill();c.stroke()})})}
      if(t>=.2)shaft(60,232,true);
      at(c,-kick*.8,kick*.5,1+Math.abs(kick)*.002,1,-kick*.002,function(){heart(c);if(t>=.2){cracks(c,D.W,out(q(t,.2,.36)),"#2a0205","#ff9aa2",7);c.fillStyle="#1d0103";c.beginPath();c.ellipse(16,-6,25,19,an,0,TAU);c.fill()}});
      if(t<.2){shaft(-330,0,false);shaft(-40,0,true)}else shaft(-300,2,false);
      chips(c,D.B,t,["#ff5a66","#c4172b","#ff8d95"],13);
      lit(c,function(){if(k<1)at(c,16+d*.866,-6-d*.5,1,1,an,function(){c.globalAlpha=.5;c.fillStyle="#fff0dc";sliver(c,-900,0,60,0,14)});var f=1-q(t,.2,.42);if(t>=.2&&f>0){glow(c,16,-6,190*f+40,"#fff0dc",f);for(var i=0;i<8;i++){var a=i*PI/4+.3;c.globalAlpha=f;c.fillStyle="#fff";sliver(c,16+Math.cos(a)*40,-6+Math.sin(a)*40,16+Math.cos(a)*(120+90*(1-f)),-6+Math.sin(a)*(120+90*(1-f)),7*f)}}})}},

    bludgeoning:{hit:.24,end:1.4,col:"#ffd0b0",back:"#3f1410",make:function(r){return {B:burst(r,30,.24,-60,-60,900,1300),W:web(r,-70,-60,9,190)}},draw:function(c,t,D,V){
      var k=q(t,0,.24),b=q(t,.24,.75),sq=t<.24?0:Math.exp(-(t-.24)*8)*Math.cos((t-.24)*26),z=out(q(t,.24,.4));
      at(c,z*12+sq*26,z*9+sq*20,1-sq*.2-z*.02,1+sq*.1-z*.02,z*.055+sq*.07,function(){heart(c);
        if(t>=.24){inHeart(c,function(){var g=c.createRadialGradient(-70,-60,10,-70,-60,96);g.addColorStop(0,al("#1d0103",.85*z));g.addColorStop(.75,al("#4a0610",.6*z));g.addColorStop(1,al("#4a0610",0));c.fillStyle=g;c.fillRect(-300,-300,600,600)});cracks(c,D.W,z,"#2a0205","#ff9aa2",9)}});
      if(b<1){var e=k*k,x=t<.24?-70-(1-e)*(V.w*.5+120):-70-out(b)*430,y=t<.24?-60-(1-e)*330:-60-out(b)*260+b*b*420;c.save();c.globalAlpha=1-q(b,.55,1);c.translate(x-74,y-62);c.scale(1.4,1.4);c.rotate(-k*2+b*2.4);
        c.fillStyle="#6c7680";c.strokeStyle="#14171a";c.lineWidth=7;for(var i=0;i<9;i++){var a=i*TAU/9;poly(c,[Math.cos(a-.17)*76,Math.sin(a-.17)*76,Math.cos(a)*124,Math.sin(a)*124,Math.cos(a+.17)*76,Math.sin(a+.17)*76]);c.fill();c.stroke()}
        c.rotate(k*2-b*2.4);var g=c.createRadialGradient(-28,-32,6,0,0,92);g.addColorStop(0,"#dfe7ee");g.addColorStop(.35,"#87929c");g.addColorStop(1,"#2b3136");c.fillStyle=g;c.beginPath();c.arc(0,0,84,0,TAU);c.fill();c.stroke();c.restore()}
      chips(c,D.B,t,["#ff5a66","#c4172b","#8c0e1c"],22);
      lit(c,function(){var f=1-q(t,.24,.6);if(t>=.24&&f>0){c.save();c.translate(-70,-60);ring(c,70+out(1-f)*330,30*f,"#ffd0b0",f*.8);glow(c,0,0,240*f,"#fff0e0",f);c.restore()}})}},

    acid:{hit:.22,end:2,col:"#8ee04a",back:"#1c3a08",make:function(r){return {
      H:[[-104,10,46],[96,-6,36],[10,92,50],[-52,96,22],[150,-44,20],[60,34,18]].map(function(h,i){return {x:h[0],y:h[1],r:h[2],b:.5+i*.12,w:bits(r,9,function(){return .78+r()*.4})}}),
      P:[[-200,90],[-160,190],[-112,120],[-64,236],[-18,110],[34,270],[84,110],[126,206],[170,100],[206,60]].map(function(p){return [p[0],p[1]*(.85+r()*.3),.3+r()*.2,12+r()*7]}),
      B:bits(r,34,function(){return {b:.35+r()*1.1,l:.5+r()*.4,x:(r()-.5)*380,y:-150+r()*280,vx:(r()-.5)*60,vy:-160-r()*190,s:r(),d:1}}),S:burst(r,30,.2,0,-190,760,1700)}},draw:function(c,t,D,V){
      var k=ease(q(t,.22,1.3)),f=q(t,0,.22),i;
      heart(c,{a:"#c7d85a",b:"#4d6a12",rim:"#1a2a05",gloss:.3},k*.62);
      D.H.forEach(function(h){var z=out(q(t,h.b,h.b+.55));if(z<=0)return;inHeart(c,function(){[["#b9ff5c",1.28],["#3c6a0c",1.1],["#0c1403",.92]].forEach(function(l){c.fillStyle=l[0];c.beginPath();for(var i=0;i<=9;i++){var a=i*TAU/9,w=h.w[i%9]*h.r*z*l[1],a2=a-TAU/18,w2=(h.w[(i+8)%9]+h.w[i%9])/2*h.r*z*l[1]*1.09;if(i)c.quadraticCurveTo(h.x+Math.cos(a2)*w2,h.y+Math.sin(a2)*w2,h.x+Math.cos(a)*w,h.y+Math.sin(a)*w);else c.moveTo(h.x+Math.cos(a)*w,h.y+Math.sin(a)*w)}c.fill()})})});
      function goo(gw,col,dy){c.fillStyle=col;c.strokeStyle=col;c.lineCap="round";c.save();c.beginPath();c.rect(-260,-300,520,900);c.clip();
        inHeart(c,function(){var y=-240+out(q(t,.2,.6))*96;c.beginPath();c.moveTo(-260,-300);c.lineTo(-260,y);for(var x=-260;x<=260;x+=40)c.quadraticCurveTo(x+20,y+(x/40%2?26:-10)+dy,x+40,y+dy);c.lineTo(260,-300);c.fill()});
        D.P.forEach(function(p){var z=ease(q(t,p[2],p[2]+1.1));if(z<=0)return;var y0=p[0]===-20||p[0]===30?-150:-190,y1=y0+p[1]*z;c.save();c.clip(HP);c.lineWidth=p[3]*2*gw;c.beginPath();c.moveTo(p[0],y0);c.lineTo(p[0],y1);c.stroke();c.beginPath();c.ellipse(p[0],y1,p[3]*1.35*gw,p[3]*1.7*gw,0,0,TAU);c.fill();c.restore()});c.restore()}
      goo(1.25,"#3f7a0e",7);goo(1,"#8ee04a",0);
      D.P.forEach(function(p){var z=ease(q(t,p[2],p[2]+1.1));if(z>.1)inHeart(c,function(){c.fillStyle="rgba(240,255,200,.75)";c.beginPath();c.ellipse(p[0]-p[3]*.4,-190+p[1]*z*.96,3.5,9,.2,0,TAU);c.fill()})});
      [[-60,150,.95],[8,196,1.15],[70,128,1.05]].forEach(function(p,i){var z=q(t,p[2],p[2]+.75),y=p[1]+z*(i===1?70:52);if(z>0){c.fillStyle="#6fbf2e";c.beginPath();c.moveTo(p[0],y-34*z);c.quadraticCurveTo(p[0]+15,y,p[0],y+15);c.quadraticCurveTo(p[0]-15,y,p[0],y-34*z);c.fill()}});
      if(f<1){c.fillStyle="#8ee04a";at(c,-(1-f)*180,-190-(1-f*f)*(V.h*.4),1,1+(1-f)*.7,.3*(1-f),function(){c.beginPath();c.ellipse(0,0,74,64,0,0,TAU);c.fill();c.fillStyle="#d4ff8a";c.beginPath();c.ellipse(-24,-22,20,12,-.6,0,TAU);c.fill()})}
      fly(c,D.S,t,function(p,x,y,k){c.fillStyle=p.s>.5?"#8ee04a":"#c4f57e";c.globalAlpha=Math.min(1,k*2);c.beginPath();c.arc(x,y,6+p.s*11,0,TAU);c.fill();c.globalAlpha=1});
      fly(c,D.B,t,function(p,x,y,k){c.globalAlpha=Math.min(1,k*3);c.strokeStyle="#d4ff8a";c.lineWidth=4;c.beginPath();c.arc(x,y,6+p.s*13,0,TAU);c.stroke();c.globalAlpha=1})}},

    cold:{hit:.2,end:1.7,col:"#9fe3ff",back:"#0c2c4a",make:function(r){var S=[],i;
      for(i=0;i<17;i++){var a=PI*(.06+.88*i/16)+(r()-.5)*.1,l=(74+r()*92)*(1-.42*Math.max(0,Math.sin(a)-.6)/.4);S.push({x:Math.cos(a)*(150+r()*30),y:20+Math.sin(a)*(120+r()*40),a:a+(r()-.5)*.5,l:l,w:20+r()*22,b:.24+r()*.4})}
      [[-196,-110,3.5],[190,-120,-.4],[-120,-214,4.200],[128,-212,-1.1],[0,-150,-1.570]].forEach(function(p){S.push({x:p[0]*.86,y:p[1]*.86,a:p[2],l:90+r()*50,w:20+r()*12,b:.35+r()*.3})});
      return {S:S,W:web(r,-20,-20,6,150),F:bits(r,30,function(){var a=r()*TAU,v=280+r()*620;return {b:.2,l:.9+r()*.55,x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:120,s:r(),a:r()*6}}),E:bits(r,60,function(r,i){return [i%4,r(),.06+r()*.17,r()]})}},draw:function(c,t,D,V){
      var k=ease(q(t,.18,.75)),w=V.w/2,h=V.h/2,z=out(q(t,.25,1.3));
      c.save();c.strokeStyle="rgba(205,240,255,.5)";c.fillStyle="rgba(170,225,255,.07)";c.lineWidth=2.5;D.E.forEach(function(e){var s=e[0],p=(e[1]-.5)*(s<2?V.w:V.h),l=e[2]*Math.min(V.w,V.h,1100)*z*1.5,x=s<2?p:(s===2?-w:w),y=s<2?(s?V.bot:V.top):V.my+p,dx=s<2?(e[3]-.5)*.8:(s===2?1:-1),dy=s<2?(s?-1:1):(e[3]-.5)*.8;c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));poly(c,[0,-l*.16,l,0,0,l*.16]);c.fill();c.beginPath();c.moveTo(0,0);c.lineTo(l,0);for(var i=1;i<5;i++){c.moveTo(l*i/5,0);c.lineTo(l*(i/5+.12),l*.13*(1-i/6));c.moveTo(l*i/5,0);c.lineTo(l*(i/5+.12),-l*.13*(1-i/6))}c.stroke();c.restore()});c.restore();
      function shard(s){var g=out(q(t,s.b,s.b+.28));if(g<=0)return;at(c,s.x,s.y,g,g,s.a,function(){var a=c.createLinearGradient(0,-s.w,0,s.w);a.addColorStop(0,"#f4fcff");a.addColorStop(.48,"#a8e2fb");a.addColorStop(.5,"#5fb4dd");a.addColorStop(1,"#2a73a6");c.fillStyle=a;c.strokeStyle="#123a5c";c.lineWidth=5;c.lineJoin="round";poly(c,[-30,-s.w*.7,s.l*.62,-s.w,s.l,0,s.l*.62,s.w,-30,s.w*.7]);c.fill();c.stroke();c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=3;c.beginPath();c.moveTo(-10,0);c.lineTo(s.l*.95,0);c.stroke()})}
      D.S.forEach(function(s,i){if(i%2)shard(s)});
      at(c,knock(t,.2,60)*7,0,1,1,0,function(){heart(c,{a:"#9fdcf6",b:"#155a94",rim:"#0b2b4a",gloss:1},k*.94);if(k>.2){inHeart(c,function(){c.globalAlpha=k*.2;c.fillStyle="#fff";poly(c,[-224,-60,-60,-224,30,-150,-150,60]);c.fill();poly(c,[60,-200,120,-224,-60,140,-90,90]);c.fill();c.globalAlpha=1});cracks(c,D.W,out(q(t,.45,.9)),"rgba(240,252,255,.9)",null,5)}});
      D.S.forEach(function(s,i){if(!(i%2))shard(s)});
      fly(c,D.F,t,function(p,x,y,k,s){c.save();c.globalAlpha=Math.min(1,k*1.6);c.translate(x,y);c.rotate(p.a+s*2);c.strokeStyle=p.s>.5?"#ffffff":"#9fe3ff";c.lineWidth=4;var z=10+p.s*20;c.beginPath();for(var j=0;j<3;j++){var a=j*PI/3,X=Math.cos(a)*z,Y=Math.sin(a)*z;c.moveTo(-X,-Y);c.lineTo(X,Y)}c.stroke();c.restore()});
      lit(c,function(){var f=1-q(t,.18,.55);if(t>=.18)glow(c,0,0,420*f,"#bfeaff",f*.9)})}},

    fire:{hit:.16,end:2,col:"#ff7a2b",back:"#5a1a04",make:function(r){return {W:web(r,-10,30,7,210).concat(web(r,70,-90,5,110)),
      F:bits(r,250,function(r,i){var a=r()*TAU,e=.5+r()*.5;return {b:.1+Math.pow(r(),1.3)*1.150,l:.45+r()*.5,x:Math.cos(a)*212*e,y:-20+Math.sin(a)*190*e+(a<PI?20:0),vx:(r()-.5)*90,vy:-340-r()*480,s:r(),d:.6,h:r()}}),
      E:bits(r,46,function(){return {b:.15+r()*1,l:.6+r()*.6,x:(r()-.5)*420,y:100-r()*260,vx:(r()-.5)*420,vy:-420-r()*700,s:r(),d:1}})}},draw:function(c,t,D,V){
      var k=ease(q(t,.16,.85)),hot=1-q(t,1.1,1.95),j;
      lit(c,function(){glow(c,0,60,520,"#ff5a14",.45*Math.min(1,t*5)*(.35+.65*hot),1.1);fly(c,D.F,t,function(p,x,y,k,s){if(p.h<.5){var z=(96+p.s*66)*(.35+.65*k)*Math.min(1,s*9);glow(c,x+Math.sin(s*9+p.a*3)*9,y,z,k>.62?"#ffb03a":k>.32?"#ff6a1c":"#c22a08",k*.8,1.5)}})});
      at(c,Math.sin(t*46)*3*hot,0,1+.03*hot*Math.sin(t*20),1,0,function(){heart(c,{a:"#6b3a2a",b:"#160806",rim:"#080202",gloss:.12},k*.96);
        if(k>0)inHeart(c,function(){lit(c,function(){c.lineCap=c.lineJoin="round";[["#a02a06",26,.4],["#ff6a1c",13,.8],["#ffd27a",5,1]].forEach(function(l){c.strokeStyle=l[0];c.lineWidth=l[1];c.globalAlpha=l[2]*(.45+.55*Math.max(.55,hot));D.W.forEach(function(p){part(c,p,k)})});c.globalAlpha=1;glow(c,0,210,190,"#ff5a14",.55*k)})})});
      lit(c,function(){fly(c,D.F,t,function(p,x,y,k,s){if(p.h>=.5){var z=(52+p.s*56)*(.3+.7*k)*Math.min(1,s*9);glow(c,x+Math.sin(s*10+p.s*6)*10,y,z,k>.7?"#ffe08a":k>.4?"#ff9a2b":"#e0400c",k*.62,1.5)}});fly(c,D.E,t,function(p,x,y,k,s){glow(c,x+Math.sin(s*8+p.s*9)*16,y,9+p.s*9,"#ffc05a",k*1.4)});var f=1-q(t,.1,.4);if(t>=.1)glow(c,0,0,460*f,"#ffd27a",f)});
      lit(c,function(){[[-150,-150,.9],[-60,-128,.7],[70,-140,.8],[158,-150,1]].forEach(function(p){var z=out(q(t,1.1,1.700))*p[2];if(z>0){glow(c,p[0],p[1]-60*z,42*z,"#ff6a1c",.7,1.9);glow(c,p[0],p[1]-44*z,22*z,"#ffd27a",.8,1.9)}})})}},

    lightning:{hit:.1,end:1.5,col:"#b9c6ff",back:"#141d5c",make:function(r){var L=[],i;for(i=0;i<3;i++)L.push({b:[.06,.26,.48][i],x:(r()-.5)*150,k:[1,.8,1][i],p:null,s:Math.floor(r()*1e6)+1,g:web(r,(r()-.5)*160,(r()-.5)*160,6,240)});
      return {L:L,W:web(r,-8,-70,8,190),B:burst(r,40,.08,0,-120,1000,900)}},draw:function(c,t,D,V){
      var zap=0;D.L.forEach(function(l){var s=t-l.b;if(s>=0)zap=Math.max(zap,(1-q(s,0,.16))*l.k)});
      function bolt(p,w,a){[["#4b5cff",w*3.4,.4],["#b9c6ff",w*1.700,.8],["#ffffff",w*.8,1]].forEach(function(l){c.globalAlpha=l[2]*a;c.strokeStyle=l[0];c.lineWidth=l[1];part(c,p,1)});c.globalAlpha=1}
      lit(c,function(){glow(c,0,-30,560,"#6b7cff",.55*zap+.14)});
      at(c,(zap>.3?Math.sin(t*170)*9:0),0,1,1,0,function(){heart(c,{a:"#c9c6ff",b:"#3a2f9c",rim:"#0d0a3a",gloss:.6},Math.max(zap*.9,.62*q(t,.1,.5)));
        inHeart(c,function(){lit(c,function(){c.lineCap=c.lineJoin="round";var g=out(q(t,.1,.6)),e=.55+.45*Math.max(zap,1-q(t,.6,1.400));[["#4b5cff",20,.5],["#b9c6ff",9,.9],["#ffffff",4,1]].forEach(function(l){c.strokeStyle=l[0];c.lineWidth=l[1];c.globalAlpha=l[2]*e;D.W.forEach(function(p){part(c,p,g)})})})})});
      lit(c,function(){c.lineCap=c.lineJoin="round";D.L.forEach(function(l,i){var s=t-l.b,a=1-q(s,.05,.22);if(s<0||a<=0)return;var r=rng(l.s+(s>.07?7:0)),x0=l.x+(r()-.5)*260,p=strike(r,x0,V.top-20,l.x*.4,-120,13,120),j=2*(3+Math.floor(r()*3));bolt(p,13*l.k,a);bolt(jag(r,p[j],p[j+1],PI/2+(r()<.5?.7:-.7),260,7,.9),6*l.k,a*.8);bolt(jag(r,p[j+8],p[j+9],PI/2+(r()<.5?.9:-.9),190,6,.9),5*l.k,a*.7);l.g.forEach(function(w){bolt(w,4*l.k,a*.8)});glow(c,l.x*.4,-120,190*a,"#ffffff",a)})});
      sparks(c,D.B,t,"#b9c6ff",15)}},

    necrotic:{hit:.25,end:2,col:"#a8c08a",back:"#10180c",make:function(r){return {W:web(r,10,-20,10,230),
      T:bits(r,11,function(r,i){var a=i*TAU/11+(r()-.5)*.3;return {a:a,s:r()<.5?1:-1,w:15+r()*15,b:r()*.18,l:.85+r()*.3}}),
      G:bits(r,46,function(){return {b:.35+r()*1.05,l:.5+r()*.45,x:(r()-.5)*330,y:-140+r()*280,vx:(r()-.5)*130,vy:-220-r()*320,s:r(),d:.7}})}},draw:function(c,t,D,V){
      var k=ease(q(t,.25,1.3)),sh=1-k*.13;
      D.T.forEach(function(p){var z=ease(q(t,p.b,p.b+.55)),R=Math.max(V.w,V.h)*.62;if(z<=0)return;c.save();c.rotate(p.a);c.fillStyle="#050805";c.strokeStyle="rgba(140,170,100,.35)";c.lineWidth=5;var e=R-(R-150*p.l)*z,b=p.s*90;c.beginPath();c.moveTo(R,-p.w*2.4);c.bezierCurveTo(R*.7,-p.w*2+b,e+(R-e)*.35,-p.w-b,e,0);c.bezierCurveTo(e+(R-e)*.35,p.w-b,R*.7,p.w*2+b,R,p.w*2.4);c.closePath();c.fill();c.stroke();c.restore()});
      lit(c,function(){glow(c,0,0,430,"#7f9a5c",.3*Math.min(1,t*4)*(1-.5*q(t,1.1,2)))});
      at(c,0,k*12,sh*(1+.02*Math.sin(t*24)*(1-k)),sh,-k*.03,function(){heart(c,{a:"#8f9484",b:"#23271e",rim:"#060804",gloss:.05},k*.96);
        inHeart(c,function(){c.lineCap=c.lineJoin="round";c.strokeStyle="#070a05";c.lineWidth=12;D.W.forEach(function(p){part(c,p,k)});c.strokeStyle="rgba(168,192,138,.55)";c.lineWidth=3;c.translate(3,3);D.W.forEach(function(p){part(c,p,k)});
          c.translate(-3,-3);[[-118,-70,62,44],[96,40,46,58],[-24,120,50,34],[126,-112,40,30]].forEach(function(b,i){var z=out(q(t,.6+i*.14,1.3+i*.1));c.fillStyle="rgba(8,12,6,.5)";c.beginPath();c.ellipse(b[0],b[1],b[2]*z,b[3]*z,i,0,TAU);c.fill()})})});
      lit(c,function(){fly(c,D.G,t,function(p,x,y,k,s){glow(c,x+Math.sin(s*7+p.s*9)*24,y,(20+p.s*30)*(.5+k*.5),p.s>.6?"#d8ecb8":"#7fa05a",k*.6,1.8)})})}},

    poison:{hit:.2,end:2,col:"#5fd08a",back:"#0c3320",make:function(r){return {W:web(r,-50,10,8,220),
      C:bits(r,40,function(r,i){var a=r()*TAU,d=110+r()*250;return {a:a,d:d,z:90+r()*120,b:r()*.35,w:(r()<.5?1:-1)*(.3+r()*.5),s:r()}}),
      B:bits(r,30,function(){return {b:.3+r()*1.2,l:.45+r()*.5,x:(r()-.5)*400,y:-120+r()*320,vx:(r()-.5)*50,vy:-130-r()*170,s:r(),d:.6}}),R:[[-150,-170,26],[172,-60,34],[-206,40,20],[120,150,28],[-96,196,18],[206,-150,16],[24,-210,14]]}},draw:function(c,t,D,V){
      var k=ease(q(t,.25,1.2)),f=1-.62*q(t,1,2);
      function cloud(front){D.C.forEach(function(p,i){if((i%3===0)!==front)return;var z=out(q(t,p.b,p.b+.6)),a=p.a+p.w*Math.min(t,2)*.8,d=p.d*(.45+.55*z)*(1+.12*t);glow(c,Math.cos(a)*d,Math.sin(a)*d*.8+20,p.z*(.5+z*.7),p.s>.5?"#3fae62":"#1f7a48",z*f*(front?.3:.5))})}
      cloud(false);
      at(c,0,0,1+.045*Math.sin(t*9)*(1-q(t,1.2,2)),1-.03*Math.sin(t*9)*(1-q(t,1.2,2)),0,function(){heart(c,{a:"#8fd873",b:"#14532e",rim:"#041a0e",gloss:.4},k*.86);
        inHeart(c,function(){c.lineCap=c.lineJoin="round";c.strokeStyle="rgba(8,46,24,.85)";c.lineWidth=11;D.W.forEach(function(p){part(c,p,k)});c.strokeStyle="rgba(160,255,150,.6)";c.lineWidth=4;D.W.forEach(function(p){part(c,p,k)});
          [[-110,-90,40],[92,-40,52],[-20,90,44],[40,-140,24],[-150,10,22]].forEach(function(b,i){var z=out(q(t,.5+i*.12,1.1+i*.12));glow(c,b[0],b[1],b[2]*1.7*z,"#7a3f9c",.75)})})});
      cloud(true);
      function bub(x,y,r,a){c.globalAlpha=a;c.fillStyle="rgba(120,230,140,.28)";c.strokeStyle="#a5f5a8";c.lineWidth=4;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();c.fillStyle="rgba(240,255,240,.9)";c.beginPath();c.ellipse(x-r*.35,y-r*.4,r*.24,r*.14,-.6,0,TAU);c.fill();c.globalAlpha=1}
      fly(c,D.B,t,function(p,x,y,k,s){bub(x+Math.sin(s*6+p.s*7)*8,y,(8+p.s*18)*Math.min(1,s*6)*(k<.12?1.4:1),Math.min(1,k*6))});
      D.R.forEach(function(b,i){var z=out(q(t,1+i*.1,1.350+i*.1));if(z>0)bub(b[0],b[1],b[2]*z,z)})}},

    psychic:{hit:.2,end:1.7,col:"#ff7ad9",back:"#4a0f4a",make:function(r){return {S:bits(r,11,function(r,i){return {o:(r()-.5)*2,f:r()}}),B:burst(r,20,.2,0,0,640,0)}},draw:function(c,t,D,V){
      var a=1-q(t,.2,1.5),g=t<.1?0:1,i,n=t<.1?1:11,h=470/n;
      lit(c,function(){glow(c,0,0,480,"#d23fb0",.4*Math.min(1,t*5)*(.45+.55*a));
        for(i=0;i<6;i++){var s=t-i*.13,k=q(s,0,.9);if(s<=0||k>=1)continue;var R=80+(1-k)*(1-k)*620;c.globalAlpha=Math.sin(k*PI)*.75;c.strokeStyle=i%2?"#8a6bff":"#ff7ad9";c.lineWidth=10-6*k;c.beginPath();for(var j=0;j<=72;j++){var A=j*TAU/72,w=R+Math.sin(A*7+t*11+i)*20*(1-k*.4);j?c.lineTo(Math.cos(A)*w,Math.sin(A)*w):c.moveTo(Math.cos(A)*w,Math.sin(A)*w)}c.stroke()}
        [6.5,4.500].forEach(function(m,j){var z=g*(.25+a);[[1,"#ff3fc0"],[-1,"#3fd8ff"]].forEach(function(p){at(c,p[0]*(12+Math.abs(Math.sin(t*m*3+j))*52*a),Math.cos(t*m*2.3)*18*a*p[0],1+j*.05*a,null,0,function(){c.globalAlpha=(j?.2:.4)*Math.min(1,z);c.fillStyle=p[1];c.fill(HP);c.globalAlpha=1})})})});
      for(i=0;i<n;i++){var y=-236+i*h,s=D.S[i],dx=g*(s.o*17+Math.sin(t*26+i*1.7)*42*a*a*(s.f>.3?1:.2));c.save();c.beginPath();c.rect(-420,y,840,h+1.6);c.clip();c.translate(dx,0);heart(c,{a:"#ff9ae4",b:"#6a1a7a",rim:"#24052c",gloss:.5},.8*q(t,.1,.7));c.restore()}
      lit(c,function(){c.lineCap="round";for(i=0;i<2;i++){var z=out(q(t,.3+i*.1,1.2));c.strokeStyle=i?"#ffffff":"#ff7ad9";c.lineWidth=i?4:13;c.globalAlpha=(i?.9:.45)*(.45+.55*a);c.beginPath();for(var j=0;j<=90*z;j++){var A=j/90*TAU*2.6-t*2.4*a,R=6+j*1.150;j?c.lineTo(Math.cos(A)*R,-20+Math.sin(A)*R*.9):c.moveTo(Math.cos(A)*R,-20+Math.sin(A)*R*.9)}c.stroke()}c.globalAlpha=1});
      sparks(c,D.B,t,"#ff7ad9",15)}},

    force:{hit:.2,end:1.6,col:"#c08cff",back:"#2c1160",make:function(r){var M=[8,-30],O=[],P=[],i,n=7;for(i=0;i<n;i++)O.push(i*TAU/n+.35+(r()-.5)*.4);
      for(i=0;i<n;i++){var a=O[i],b=O[(i+1)%n]+(i===n-1?TAU:0),m=(a+b)/2;P.push({p:[M[0],M[1],M[0]+Math.cos(a)*520,M[1]+Math.sin(a)*520,M[0]+Math.cos(m)*700,M[1]+Math.sin(m)*700,M[0]+Math.cos(b)*520,M[1]+Math.sin(b)*520],a:m,d:20+r()*20,r:(r()-.5)*.13})}
      return {P:P,B:burst(r,46,.36,0,-20,900,0),A:[[-2.700,.12,90],[-.45,.22,-110],[-1.500,.34,70]]}},draw:function(c,t,D,V){
      var sp=out(q(t,.36,.9)),i,fl=1-q(t,.36,.75);
      lit(c,function(){glow(c,0,-10,470,"#8a4bff",.25+.5*fl*(t>.1?1:0));if(t>.36){for(i=0;i<2;i++)ring(c,90+out(q(t,.36+i*.1,.95+i*.1))*430,26*(1-q(t,.36+i*.1,.95+i*.1)),"#c08cff",(1-q(t,.36+i*.1,.95+i*.1))*.9)}
        var h=out(q(t,.05,.5)),R=275;c.save();c.rotate(.5*(1-h));c.strokeStyle="#c08cff";c.globalAlpha=h*(.3+.45*fl);c.lineWidth=5;[0,1].forEach(function(j){c.beginPath();for(i=0;i<=6;i++){var a=i*PI/3+j*PI/6;i?c.lineTo(Math.cos(a)*R,Math.sin(a)*R):c.moveTo(Math.cos(a)*R,Math.sin(a)*R)}c.stroke()});c.beginPath();c.arc(0,0,R+20,0,TAU);c.stroke();c.restore();c.globalAlpha=1;
        if(sp>0){glow(c,8,-30,230,"#c08cff",.9*sp);glow(c,8,-30,120,"#ffffff",.6*sp)}});
      if(sp<=0)at(c,knock(t,.12)*10+knock(t,.22)*-10,0,1,1,0,function(){heart(c,{a:"#ff8ab0",b:"#6a1a8a",rim:"#1d0733",gloss:.6},.3*q(t,.1,.3))});
      else D.P.forEach(function(p){c.save();c.translate(Math.cos(p.a)*p.d*sp,Math.sin(p.a)*p.d*sp);c.rotate(p.r*sp);poly(c,p.p);c.save();c.clip();heart(c,{a:"#ff8ab0",b:"#6a1a8a",rim:"#1d0733",gloss:.6},.55);inHeart(c,function(){c.strokeStyle="#e6d0ff";c.lineWidth=10;poly(c,p.p);c.stroke()});c.restore();c.restore()});
      lit(c,function(){D.A.forEach(function(m){var k=q(t,m[1]-.22,m[1]),R=Math.max(V.w,V.h)*.7;if(k>0&&k<1){for(i=0;i<16;i++){var z=k-i*.018;if(z<0)continue;var e=1-z*z,x=Math.cos(m[0])*R*e-Math.sin(m[0])*Math.sin(z*PI)*m[2],y=-20+Math.sin(m[0])*R*e+Math.cos(m[0])*Math.sin(z*PI)*m[2];glow(c,x,y,(46-i*2.3),i<2?"#ffffff":"#a45cff",1-i/16)}}var f=1-q(t,m[1],m[1]+.25);if(t>=m[1]&&f>0)glow(c,Math.cos(m[0])*60,-20+Math.sin(m[0])*60,190*f,"#e6d0ff",f)})});
      sparks(c,D.B,t,"#c08cff",17)}},

    radiant:{hit:.2,end:1.8,col:"#ffd35a",back:"#5a3d06",make:function(r){return {W:web(r,0,-40,8,230),R:bits(r,18,function(r,i){return {a:i*TAU/18+(r()-.5)*.14,l:.6+r()*.6,w:9+r()*16}}),B:bits(r,44,function(){return {b:.2+r()*1.1,l:.5+r()*.6,x:(r()-.5)*420,y:210-r()*330,vx:(r()-.5)*60,vy:-160-r()*330,s:r(),d:.6}})}},draw:function(c,t,D,V){
      var on=out(q(t,.04,.2)),f=1-ease(q(t,.45,1.35)),k=q(t,.2,.45),w=(16+on*150)*(.22+.78*f),g;
      lit(c,function(){glow(c,0,-10,620,"#ffc23a",(.16+.5*f)*on);
        D.R.forEach(function(p){var l=(260+p.l*330)*out(q(t,.16,.6))*(.62+.38*f);c.save();c.rotate(p.a+.12*out(q(t,.2,1.7)));g=c.createLinearGradient(120,0,120+l,0);g.addColorStop(0,al("#ffe9a8",.55*(.35+.65*f)));g.addColorStop(1,al("#ffc23a",0));c.fillStyle=g;poly(c,[110,-p.w*.4,120+l,-p.w*2.2,120+l,p.w*2.2,110,p.w*.4]);c.fill();c.restore()})});
      function beam(m,a){g=c.createLinearGradient(-w*m,0,w*m,0);g.addColorStop(0,al("#ffc23a",0));g.addColorStop(.3,al("#ffdf7a",.5*a));g.addColorStop(.5,al("#fffbe8",a));g.addColorStop(.7,al("#ffdf7a",.5*a));g.addColorStop(1,al("#ffc23a",0));c.fillStyle=g;c.fillRect(-w*m,V.top-10,w*2*m,(V.h*1.1)*on)}
      lit(c,function(){beam(1.5,.5*(.12+.88*f))});
      heart(c,{a:"#ffd98a",b:"#b3521a",rim:"#5a2206",gloss:.8},k*.7);
      inHeart(c,function(){lit(c,function(){glow(c,0,-20,400,"#fff3c4",.95*k*f);c.lineCap=c.lineJoin="round";[["#ff9a1c",24,.4],["#ffd35a",11,.8],["#fffbe8",5,1]].forEach(function(l){c.strokeStyle=l[0];c.lineWidth=l[1];c.globalAlpha=l[2]*(.6+.4*f);D.W.forEach(function(p){part(c,p,out(q(t,.25,.9)))})});c.globalAlpha=1})});
      lit(c,function(){c.strokeStyle="#ffe9a8";c.lineWidth=8;c.globalAlpha=k*(.6+.4*f);c.stroke(HP);c.lineWidth=26;c.globalAlpha=k*.22;c.stroke(HP);c.globalAlpha=1;if(f>0)beam(.8,.75*f*f);fly(c,D.B,t,function(p,x,y,k){glow(c,x,y,9+p.s*15,p.s>.6?"#ffffff":"#ffd35a",k*1.300)})})}},

    thunder:{hit:.14,end:1.5,col:"#7fa8ff",back:"#10204f",make:function(r){return {W:web(r,0,-10,10,240),B:burst(r,34,.14,0,0,1100,600)}},draw:function(c,t,D,V){
      var a=t<.14?0:Math.exp(-(t-.14)*3.4),i,z=out(q(t,.14,.4)),R=Math.hypot(V.w,V.h)*.62;
      lit(c,function(){glow(c,0,0,520,"#4b78e8",.18+.5*a);for(i=0;i<5;i++){var k=q(t,.12+i*.1,.8+i*.1);if(k<=0||k>=1)continue;ring(c,60+out(k)*R,52*(1-k),i%2?"#4b78e8":"#7fa8ff",(1-k)*.8);ring(c,44+out(k)*R,9*(1-k),"#ffffff",(1-k)*.9)}});
      [-2,-1,1,2].forEach(function(m){c.save();c.scale(m<0?-1:1,1);var n=Math.abs(m),v=out(q(t,.5+n*.1,.95+n*.1));c.globalAlpha=v*(n===1?.85:.5);c.strokeStyle="#7fa8ff";c.lineCap="round";c.lineWidth=17-n*3;c.beginPath();c.arc(-30,0,232+n*52+(1-v)*-50,-.46,.46);c.stroke();c.restore()});c.globalAlpha=1;
      [-1,1].forEach(function(s){if(a>.05)at(c,s*a*46*Math.abs(Math.sin(t*70)),0,1,1,0,function(){c.globalAlpha=.3*a;c.fillStyle="#7fa8ff";c.fill(HP);c.globalAlpha=1})});
      at(c,Math.sin(t*150)*24*a,Math.sin(t*117)*12*a,1+Math.sin(t*90)*.07*a,1-Math.sin(t*90)*.07*a,0,function(){heart(c,{a:"#a8b8ff",b:"#2c3a8c",rim:"#0a1038",gloss:.5},.5*z);cracks(c,D.W,z,"#070b24","#c4d4ff",9)});
      chips(c,D.B,t,["#7fa8ff","#ff7a88","#c4d4ff"],17)}},

    none:{hit:.14,end:1.2,col:"#ff8d95",back:"#5c0a10",make:function(r){return {W:web(r,-6,-20,9,200),B:burst(r,28,.14,0,-10,860,900)}},draw:function(c,t,D,V){
      var s=t<.14?0:Math.exp(-(t-.14)*8)*Math.cos((t-.14)*28),f=1-q(t,.14,.42),z=out(q(t,.14,.34)),i;
      at(c,s*14,0,1-s*.14,1+s*.1,s*.05,function(){heart(c);cracks(c,D.W,z,"#2a0205","#ff9aa2",9)});chips(c,D.B,t,["#ff5a66","#c4172b","#ff8d95"],17);
      lit(c,function(){if(t>=.14&&f>0){glow(c,0,-10,320*f,"#ffe2e4",f);for(i=0;i<10;i++){var a=i*TAU/10+.2;c.globalAlpha=f;c.fillStyle="#fff";sliver(c,Math.cos(a)*70,-10+Math.sin(a)*70,Math.cos(a)*(190+180*(1-f)),-10+Math.sin(a)*(190+180*(1-f)),10*f)}}})}}
  };
  return function(cv,type,x,y,size,power){var k=K[type]||K.none,c=cv.getContext("2d"),dp=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight,u=size/460,V={w:W/u,h:H/u,top:-y/u,bot:(H-y)/u};V.my=(V.top+V.bot)/2;
    cv.width=Math.round(W*dp);cv.height=Math.round(H*dp);var D=k.make(rng(4711+(type||"").length*977)),pw=Math.max(.4,Math.min(1,power==null?.6:power));
    function draw(t){END=k.end;t=Math.max(0,Math.min(k.end,t));var j=t<k.hit?0:Math.exp(-(t-k.hit)*8)*pw*16;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(dp*u,0,0,dp*u,(x+Math.sin(t*83)*j)*dp,(y+Math.cos(t*71)*j)*dp);
      var g=c.createRadialGradient(0,0,60,0,0,Math.max(V.w,V.h)*.62);g.addColorStop(0,al(k.back,.95));g.addColorStop(1,al(k.back,0));c.globalAlpha=ease(q(t,0,.25));c.fillStyle=g;c.fillRect(-V.w,V.top-60,V.w*2,V.h+120);c.globalAlpha=1;
      k.draw(c,t,D,V);var f=1-q(t,k.hit,k.hit+.16);if(t>=k.hit&&f>0){c.setTransform(dp,0,0,dp,0,0);c.fillStyle=al(k.col,f*.3*pw);c.fillRect(0,0,W,H)}}
    return {end:k.end,hit:k.hit,draw:draw}}
})();
