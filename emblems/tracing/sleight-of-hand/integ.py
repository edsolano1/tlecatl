import sys,json;sys.path.insert(0,'/tmp/sd')
import tl5 as tl
svg='<svg class="sb" viewBox="0 0 512 512" aria-hidden="true">'+tl.body()+'</svg>'
kf,an=tl.kfs()
Bs='html body .skico.skg2:not(#z):not(#y)'
sel=Bs+'.sk-sleightofhand>.ga>svg'
css=[Bs+'.sk-sleightofhand>.ga{left:0;top:0;width:100%;height:100%;transform:none}',
 sel+'{clip-path:circle(43.3% at 50% 50%)}',
 sel+' path.f{fill:#f3e6c4!important;fill-rule:evenodd;stroke:var(--m);stroke-width:15px;stroke-linejoin:round;paint-order:stroke}',
 sel+' path.k{fill:var(--m)!important}',
 sel+' path.mk{fill:none!important;stroke:var(--m);stroke-width:8px;stroke-linejoin:round;stroke-linecap:round}',
 sel+' .sd{opacity:0}',sel+' .sd%d{opacity:1}'%(tl.N-1),
 sel+' .sB{transform:translate(%.1fpx,%.1fpx)}'%tl.ndelta(tl.N-1),
 sel+' .sL,'+sel+' .sB,'+sel+' .sH{transform-box:view-box}',
 sel+' .sL{transform-origin:%.1fpx %.1fpx}'%(tl.GX,tl.GY),
 sel+' .sB{transform-origin:%.1fpx %.1fpx}'%(tl.GX,tl.GY)]
A=[('Sleight of Hand','.ga>svg '+s,k,tl.T,2.2,e) for s,k,e in an]
json.dump({'svg':svg,'css':css,'A':A,'kf':kf},open('/tmp/sd/sd_out.json','w'))
print(len(svg),len(A))
