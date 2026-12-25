import sys,json;sys.path.insert(0,'/tmp/ar2')
import timeline2 as TL
svg='<svg class="at" viewBox="0 0 512 512" aria-hidden="true">'+TL.body()+'</svg>'
kf,an=TL.kfs()
tm=(TL.t_to+TL.t_ld)/2;x,y=TL.pos(tm);pi=TL.pose_index(TL.phase(tm))
Bs='html body .skico.skg2:not(#z):not(#y)'
sel=Bs+'.sk-athletics>.ga>svg'
css=[Bs+'.sk-athletics>.ga{left:0;top:0;width:100%;height:100%;transform:none}',
 sel+'{clip-path:circle(43.3% at 50% 50%)}',
 sel+' path.f{fill:#f3e6c4!important;fill-rule:evenodd;stroke:var(--m);stroke-width:15px;stroke-linejoin:round;paint-order:stroke}',
 sel+' .rj{opacity:0}',sel+' .rj%d{opacity:1}'%pi,
 sel+' .rw{transform-box:view-box;transform:translate(%.0fpx,%.0fpx)}'%(x,y)]
A=[('Athletics','.ga>svg '+s,k,TL.T,0.4,e) for s,k,e in an]
json.dump({'svg':svg,'css':css,'A':A,'kf':kf},open('/tmp/at/at_out.json','w'))
print(len(svg),len(A),len('\n'.join(kf)))
