import sys,json;sys.path.insert(0,'/tmp/hv')
import hs2 as H2
body=H2.svg_body()
svg='<svg class="hs" viewBox="0 0 512 512" aria-hidden="true"><g class="hp">'+body+'</g></svg>'
kf,an=H2.kfs()
B='html body .skico.skg2:not(#z):not(#y)'
sel=B+'.sk-persuasion>.ga>svg'
css=[B+'.sk-persuasion>.ga{left:0;top:0;width:100%;height:100%}',
 sel+'{clip-path:circle(43.3% at 50% 50%)}',
 sel+' path.f{fill:#f3e6c4!important;fill-rule:evenodd;stroke:var(--m);stroke-width:15px;stroke-linejoin:round;paint-order:stroke}',
 sel+' path.k{fill:var(--m)!important;fill-rule:evenodd;stroke:none}',
 sel+' path.kc{fill:none!important;stroke:var(--m);stroke-width:7px;stroke-linecap:round;stroke-linejoin:round}',
 sel+' .hf,'+sel+' .hl{opacity:0}',sel+' .hr52{opacity:1}',
 sel+' .hlt,'+sel+' .hds,'+sel+' .hp{transform-box:view-box}',
 sel+' .hlt{transform-origin:%.0fpx %.0fpx}'%H2.H.LC, sel+' .hp{transform-origin:256px 300px}']
A=[('Persuasion','.ga>svg '+s,k,6.0,3.9,e) for s,k,e in an]
A.append(('Persuasion','.ga>svg .hds','hsDs',6.0,3.9,'linear'))
A.append(('Persuasion','.ga>svg .hp','hsPump',6.0,3.9,'ease-in-out'))
json.dump({'svg':svg,'css':css,'A':A,'kf':kf},open('/tmp/hv/hs_out.json','w'))
print(len(svg),len(A))
