"""Rebuild the 18 skill emblems (art, CSS and animation timelines).

Needs svgpathtools and a clone of https://github.com/game-icons/icons in
emblems/game-icons (or set GAME_ICONS). Writes source/data/skill_emblems.js and
the round32 style block in source/page.html. Then run tools/build.py.
Persuasion, Sleight of Hand and Athletics come ready traced from emblems/out.
"""
import re,json,glob,os,pathlib
R_=pathlib.Path(__file__).resolve().parent.parent
GI=os.environ.get('GAME_ICONS',str(R_/'emblems'/'game-icons'))
HS=json.load(open(R_/'emblems/out/persuasion.json',encoding='utf-8'))
SO=json.load(open(R_/'emblems/out/sleight_of_hand.json',encoding='utf-8'))
AT=json.load(open(R_/'emblems/out/athletics.json',encoding='utf-8'))
def D(n):
    f=glob.glob(GI+'/*/%s.svg'%n)[0];t=open(f,encoding='utf-8').read()
    ds=re.findall(r'<path[^>]*?fill="#fff"[^>]*?d="([^"]+)"|<path[^>]*?d="([^"]+)"[^>]*?fill="#fff"',t);d=' '.join(a or b for a,b in ds);assert d,n;return d
def V(n,c=''): return '<svg%s viewBox="0 0 512 512" aria-hidden="true"><path d="%s"/></svg>'%(c and ' class="%s"'%c,D(n))
def VH(a): return '<svg viewBox="0 0 512 512" aria-hidden="true"><g transform="rotate(%d 256 256)"><path d="%s"/></g></svg>'%(a,D('hand'))
def VHM(a): return '<svg viewBox="0 0 512 512" aria-hidden="true"><g transform="translate(512 0) scale(-1 1) rotate(%d 256 256)"><path d="%s"/></g></svg>'%(a,D('hand'))
BONE='M150 228h212v56H150z M92 206a46 46 0 1 0 92 0a46 46 0 1 0-92 0z M92 306a46 46 0 1 0 92 0a46 46 0 1 0-92 0z M328 206a46 46 0 1 0 92 0a46 46 0 1 0-92 0z M328 306a46 46 0 1 0 92 0a46 46 0 1 0-92 0z'
from svgpathtools import parse_path
def SPS(n,idx):
    sub=parse_path(D(n)).continuous_subpaths();return ' '.join(sub[i].d() for i in idx)
def RD(d,c='',rule=''): return '<svg class="%s" viewBox="0 0 512 512" aria-hidden="true"><path%s d="%s"/></svg>'%(c,(' fill-rule="%s"'%rule if rule else ''),d)
_bag=parse_path(D('swap-bag')).continuous_subpaths()[6].bbox()
BX=(_bag[0]+_bag[1])/2;BY=(_bag[2]+_bag[3])/2+18;BR=(_bag[1]-_bag[0])*0.33
COIN='<svg class="coin" viewBox="0 0 512 512" aria-hidden="true"><circle cx="%.0f" cy="%.0f" r="%.0f" fill="#d9a93c" stroke="#6b4a12" stroke-width="10"/><circle cx="%.0f" cy="%.0f" r="%.0f" fill="none" stroke="#7a5716" stroke-width="9"/><path d="M%.0f %.0f l14 -22 14 22 14 -22 14 22 v16 h-56z" fill="#7a5716"/></svg>'%(BX,BY,BR,BX,BY,BR*0.68,BX-28,BY+4)
EAR=SPS('elf-ear',[0,1])
PERC='<svg class="perc" viewBox="42 42 516 516" aria-hidden="true"><ellipse class="head" cx="105" cy="345" rx="170" ry="225" fill="#c9ae86"/><g class="ear" style="transform-origin:300px 330px"><g transform="translate(190 95) scale(.7)"><path fill="#f6ead0" stroke="#2f1a36" stroke-width="24" stroke-linejoin="round" paint-order="stroke" fill-rule="evenodd" d="'+EAR+'"/></g></g><g fill="none" stroke="#f6ead0" stroke-linecap="round" stroke-width="22"><path class="a1" d="M488 250 q28 42 0 84"/><path class="a2" d="M522 228 q42 64 0 128"/><path class="a3" d="M556 206 q56 86 0 172"/></g></svg>'
TB=D('tree-branch')
BAGSVG='<svg class="loot" viewBox="0 0 512 512" aria-hidden="true"><g transform="translate(30 6) scale(.9)"><path d="'+SPS('snatch',[1,2])+'" transform="translate(60 0)"/><circle class="mk" cx="233" cy="412" r="36"/><path class="mk" d="M207 420 l13 -20 13 20 13 -20 13 20"/></g></svg>'
HANDSVG='<svg class="thief" viewBox="0 0 512 512" aria-hidden="true"><g transform="translate(30 6) scale(.9)"><path fill-rule="evenodd" d="'+SPS('pay-money',[0,1])+'" transform="translate(40 20) scale(.8)"/></g></svg>'
_pb=parse_path(D('snatch')).continuous_subpaths()[2].bbox()
STAMP='<svg class="stamp" viewBox="0 0 512 512" aria-hidden="true"><circle cx="%.0f" cy="%.0f" r="40" stroke-width="12"/><path d="M%.0f %.0f l14 -22 14 22 14 -22 14 22" stroke-width="11" stroke-linejoin="round"/></svg>'%((_pb[0]+_pb[1])/2,(_pb[2]+_pb[3])/2+8,(_pb[0]+_pb[1])/2-28,(_pb[2]+_pb[3])/2+16)
def VP(right): return '<svg viewBox="-256 -256 512 512" aria-hidden="true"><g transform="%s translate(-256 -256)"><path d="%s"/></g></svg>'%('rotate(-92)' if right else 'rotate(92) scale(-1 1)',D('palm'))
import math
def ARCP(r,cx=250,cy=290,a=40):
    x1=cx+r*math.cos(math.radians(-a));y1=cy+r*math.sin(math.radians(-a));x2=cx+r*math.cos(math.radians(a));y2=cy+r*math.sin(math.radians(a))
    return 'M%.0f %.0f A%d %d 0 0 1 %.0f %.0f'%(x1,y1,r,r,x2,y2)
PERC2='<svg class="perc" viewBox="0 0 512 512" aria-hidden="true"><g class="ear"><g transform="translate(-58 58) scale(.86)"><path fill-rule="evenodd" d="'+EAR+'"/></g></g><g class="arcs" fill="none" stroke-linecap="round" stroke-width="30"><path class="a1" d="'+ARCP(115)+'"/><path class="a2" d="'+ARCP(170)+'"/><path class="a3" d="'+ARCP(225)+'"/></g></svg>'
GROUND='<svg class="ground" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 70 H33 L36 73 L37 80 L33 86 H14 Z M90 70 H67 L64 73 L63 80 L67 86 H86 Z"/></svg>'
JUMP='<svg class="jumper" viewBox="82 20 349 345" aria-hidden="true"><path d="'+SPS('jump-across',[0])+'"/></svg>'
COINS='<svg class="pile" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#5c3d0c" stroke-width="1.6" fill="#d9a93c"><circle cx="60" cy="79" r="7.5"/><circle cx="74" cy="75" r="7.5"/></g><g fill="none" stroke="#7a5716" stroke-width="1.3"><circle cx="60" cy="79" r="4.9"/><circle cx="74" cy="75" r="4.9"/></g></svg>'
COIN1='<svg class="c1" viewBox="0 0 100 100" aria-hidden="true"><circle cx="67" cy="66" r="8" fill="#e3b448" stroke="#5c3d0c" stroke-width="1.6"/><circle cx="67" cy="66" r="5.2" fill="none" stroke="#7a5716" stroke-width="1.3"/></svg>'
def R(d,c=''): return '<svg%s viewBox="0 0 512 512" aria-hidden="true"><path d="%s"/></svg>'%(c and ' class="%s"'%c,d)
L=lambda cls,inner:'<i class="%s">%s</i>'%(cls,inner)
STAR='M256 40 L296 216 L472 256 L296 296 L256 472 L216 296 L40 256 L216 216 Z'
T={
'Acrobatics':L('ga',V('tightrope','rope')+V('tightrope','walker')),
'Animal Handling':L('ga',V('sitting-dog','xbody')+V('sitting-dog','tail'))+L('gt',R(BONE))+L('gx heart',V('hearts')),
'Arcana':L('ga',V('crystal-ball'))+L('gx s1',R(STAR))+L('gx s2',R(STAR))+L('gx s3',R(STAR)),
'Athletics':L('ga',AT['svg']),
'Deception':L('ga',V('duality-mask','hl mo')+V('duality-mask','hl mir mo')+V('duality-mask','hl mm')+V('duality-mask','hl mir mm')),
'History':L('ga',V('scroll-unfurled','xsheet')+V('scroll-unfurled','xroll')),
'Insight':L('ga',V('scales','core')+V('scales','beam')+V('scales','lpan')+V('scales','rpan')),
'Intimidation':L('ga',V('daemon-skull')),
'Investigation':L('ga',V('magnifying-glass')+R(STAR,'lg')),
'Medicine':L('ga',V('pestle-mortar','bowl')+V('pestle-mortar','pes')),
'Nature':L('ga','<i class="stw"><svg class="stem" viewBox="0 0 512 512" aria-hidden="true"><g fill="none" stroke="#f3e6c4" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"><path d="M18 82 C70 70 150 66 255 76"/><path d="M100 84 C170 110 230 170 292 262"/><path d="M158 112 C172 150 180 190 182 236"/></g></svg></i>'+RD(TB,'lfa')+RD(TB,'lfb')+RD(TB,'lfc')),
'Perception':L('gp',PERC2),
'Performance':L('ga',V('lyre'))+L('gx n1',V('musical-notes'))+L('gx n2',V('musical-notes'))+L('gx n3',V('musical-notes')),
'Persuasion':L('ga',HS['svg']),
'Religion':L('ga',V('angel-wings','wl')+V('angel-wings','wr')+V('angel-wings','wc')),
'Sleight of Hand':L('ga',SO['svg']),
'Stealth':L('ga',V('hood','hd')+V('hood','ey')),
'Survival':L('ga',V('camping-tent')),
}
B='html body .skico.skg2:not(#z):not(#y)'
sk=lambda name:re.sub('[^a-z]','',name.lower())
def at(name,sel,decl): return '%s.sk-%s>%s{%s}\n'%(B,sk(name),sel,decl)
def pc(name,cls,decl): return '%s.sk-%s>i>svg.%s{%s}\n'%(B,sk(name),cls,decl)
css='''<style id="round32">
/* animated skill emblems: each plays a short scene, then holds on the clean emblem before looping */
html body:not(#z):not(#y) .skico.skg2{position:relative;overflow:hidden!important;clip-path:circle(50%)}
BB>i{position:absolute;left:17%;top:17%;width:66%;height:66%;display:block;transform-origin:50% 55%}
BB>i>svg{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;display:block!important;overflow:visible;filter:drop-shadow(0 1px 0 rgba(0,0,0,.55))!important}
BB>i>svg path{fill:#f3e6c4!important}
BB>.gx{opacity:0}
BB>i>svg.mir{transform:scale(-1,1);transform-origin:50% 50%}
'''.replace('BB',B)
# Deception
css+=pc('Deception','hl.mo','clip-path:polygon(evenodd,0 0,50% 0,50% 100%,0 100%,0 0,27% 56%,50% 56%,50% 79%,27% 79%,27% 56%)')
css+=pc('Deception','hl.mm','clip-path:inset(55.4% 50% 20.4% 26.4%);transform-origin:50% 67.5%')
css+=pc('Deception','hl.mir.mm','transform:scale(-1,1)')
# Animal Handling: smaller dog, a hand that pets it
css+=at('Animal Handling','.ga','left:16%;top:38%;width:48%;height:48%')+at('Animal Handling','.gt','left:58%;top:20%;width:24%;height:24%;transform-origin:50% 50%')+at('Animal Handling','.heart','left:38%;top:24%;width:16%;height:16%')
css+=pc('Animal Handling','xbody','clip-path:polygon(24.6% 0,100% 0,100% 100%,14% 100%,14% 93%,25% 86%)')
css+=pc('Animal Handling','tail','clip-path:polygon(0 40%,24.4% 40%,24.8% 86%,13.8% 93%,13.8% 100%,0 100%);transform-origin:22% 90%')
# Arcana sparkles, fixed spots inside the ball
css+=at('Arcana','.gx','width:17%;height:17%;transform-origin:50% 50%')+at('Arcana','.s1','left:34%;top:22%')+at('Arcana','.s2','left:51%;top:36%')+at('Arcana','.s3','left:33%;top:41%')
css+=B+'.sk-arcana>.gx svg path{fill:#fff8e0!important}\n'
# Athletics: the cliff stays put, only the climber moves
css+='\n'.join(AT['css'])+'\n'
# History: the bottom roller travels down while the sheet is revealed above it
css+=pc('History','xsheet','clip-path:inset(0 0 25% 0)')
css+=pc('History','xroll','clip-path:inset(75% 0 0 0)')
# Insight: balance scales weighing
css+=pc('Insight','beam','clip-path:inset(10% 0 72% 0);transform-origin:50% 22%')
css+=pc('Insight','lpan','clip-path:inset(28% 66% 34% 0)')
css+=pc('Insight','rpan','clip-path:inset(28% 0 34% 66%)')
css+=pc('Insight','core','clip-path:polygon(34% 0,66% 0,66% 10%,34% 10%,34% 0,0 0,0 10%,34% 10%,34% 66%,0 66%,0 100%,100% 100%,100% 66%,66% 66%,66% 28%,34% 28%)')
# Intimidation
css+=at('Intimidation','.ga','left:22%;top:22%;width:56%;height:56%;transform-origin:50% 60%')
# Investigation glint
css+=pc('Investigation','lg','left:38%!important;top:6%!important;width:34%!important;height:34%!important;opacity:0')
# Medicine pestle
PES='62% 2%,92% 9%,90% 27%,73% 31%,41% 63%,27% 63%,27% 52%,59% 24%'
css+=pc('Medicine','bowl','clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+PES+',62% 2%)')
css+=pc('Medicine','pes','clip-path:polygon('+PES+');transform-origin:34% 58%')
# Nature: oak grows
LA='48% 1%,97% 1%,97% 35%,52% 35%,46% 20%'
LB='13% 44%,48% 44%,48% 99%,13% 99%'
LC='53% 46%,93% 46%,93% 99%,53% 99%'
css+=at('Nature','.ga','left:16%;top:16%;width:68%;height:68%;transform:scaleY(-1)')
css+=at('Nature','.ga>.stw','position:absolute;left:0;top:0;width:100%;height:100%;display:block')+B+'.sk-nature>.ga>.stw>svg path{fill:none!important}'+'\n'+B+'.sk-nature>.ga>svg{filter:none!important}'+'\n'
css+=pc('Nature','lfa','clip-path:polygon('+LA+');transform-origin:48% 14%')
css+=pc('Nature','lfb','clip-path:polygon('+LB+');transform-origin:35% 45%')
css+=pc('Nature','lfc','clip-path:polygon('+LC+');transform-origin:56% 48%')
# Perception: owl head tilts
css+=at('Perception','.gp','left:10%;top:10%;width:80%;height:80%')+B+'.sk-perception>i.gp>svg .arcs path{fill:none!important;stroke:#f6ead0}'+'\n'+B+'.sk-perception>i.gp>svg .ear{transform-box:view-box;transform-origin:70px 380px}'+'\n'+B+'.sk-perception>i.gp>svg .ear path{fill:#f6ead0!important}'+'\n'+B+'.sk-perception>i.gp>svg g path[class]{fill:none!important}'+'\n'+B+'.sk-perception>.gp svg .ear{transform-box:view-box}'+'\n'
# Performance: lyre left, notes drift up from it continuously
css+=at('Performance','.ga','left:14%;top:24%;width:58%;height:58%')
css+=at('Performance','.gx','left:54%;top:20%;width:28%;height:28%')
# Persuasion: two hands come in from the sides and meet
# Religion: radiant sun, rays turn slowly
WL='0 0,45% 0,40% 40%,34% 55%,33% 100%,0 100%'
WR='100% 0,55% 0,60% 40%,66% 55%,67% 100%,100% 100%'
css+=pc('Religion','wl','clip-path:polygon('+WL+');transform-origin:36% 74%')
css+=pc('Religion','wr','clip-path:polygon('+WR+');transform-origin:64% 74%')
css+=pc('Religion','wc','clip-path:polygon(45% 0,55% 0,60% 40%,66% 55%,67% 100%,33% 100%,34% 55%,40% 40%)')
# Sleight of Hand: a hand hovers over a coin purse, lifts it and slips away
css+='\n'.join(HS['css'])+'\n'
css+='\n'.join(SO['css'])+'\n'

# Stealth
css+=pc('Stealth','hd','clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,28% 51%,73% 51%,73% 64%,28% 64%,28% 51%)')
css+=pc('Stealth','ey','clip-path:inset(51% 27% 36% 28%)')
# Acrobatics: tightrope walker balancing on a still rope
TW='10% 0,82% 0,82% 50%,62% 56.5%,50% 59%,40% 61.5%,33% 61%,25% 57%,10% 52%'
css+=pc('Acrobatics','walker','clip-path:polygon('+TW+');transform-origin:38% 61%')
css+=pc('Acrobatics','rope','clip-path:polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+TW+')')
css+=at('Survival','.ga','transform-origin:50% 92%')
css+='@media (prefers-reduced-motion:no-preference){\n'
A=[ # name, selector, keyframes, seconds, offset, timing
('Acrobatics','.ga>svg.walker','skTeeter',4.8,0,'ease-in-out'),
('Animal Handling','.ga>svg.tail','skTail',1.1,0,'ease-in-out'),
('Animal Handling','.gt','skTreat',3.0,0,'ease-in-out'),('Animal Handling','.heart','skHeart',3.0,0.9,'ease-out'),
('Arcana','.ga','skBallGlow',3.6,0,'ease-in-out'),('Arcana','.s1','skTwk',3.4,0,'ease-in-out'),('Arcana','.s2','skTwk',3.4,1.15,'ease-in-out'),('Arcana','.s3','skTwk',3.4,2.3,'ease-in-out'),
*[tuple(x) for x in AT['A']],
('Deception','.ga','skFlip',6.0,0.6,'ease-in-out'),('Deception','.ga>svg.hl.mm','skMouth',6.0,0.6,'steps(1)'),('Deception','.ga>svg.hl.mir.mm','skMouthM',6.0,0.6,'steps(1)'),
('History','.ga>svg.xsheet','skUnrollS',5.6,2.7,'linear'),('History','.ga>svg.xroll','skUnrollR',5.6,2.7,'linear'),
('Insight','.ga>svg.beam','skBeam',5.0,1.0,'ease-in-out'),('Insight','.ga>svg.lpan','skPanL',5.0,1.0,'ease-in-out'),('Insight','.ga>svg.rpan','skPanR',5.0,1.0,'ease-in-out'),
('Intimidation','.ga','skLoom',4.4,3.6,'ease-in-out'),
('Investigation','.ga','skSearch',5.8,0.3,'ease-in-out'),('Investigation','.ga>svg.lg','skLens',5.8,0.3,'ease-in-out'),
('Medicine','.ga>svg.pes','skPestle',4.6,2.4,'ease-in-out'),
('Nature','.ga>.stw','skStem',7.0,1.7,'ease-in-out'),('Nature','.ga>svg.lfa','skLfA',7.0,1.7,'ease-out'),('Nature','.ga>svg.lfb','skLfB',7.0,1.7,'ease-out'),('Nature','.ga>svg.lfc','skLfC',7.0,1.7,'ease-out'),
('Perception','.gp svg .ear','skEar',4.2,2.9,'ease-in-out'),('Perception','.gp svg .a3','skWave',2.1,0,'ease-in'),('Perception','.gp svg .a2','skWave',2.1,0.7,'ease-in'),('Perception','.gp svg .a1','skWave',2.1,1.4,'ease-in'),
('Performance','.ga','skLyre',3.2,0.9,'ease-in-out'),('Performance','.n1','skNote',2.4,0,'linear'),('Performance','.n2','skNote',2.4,0.8,'linear'),('Performance','.n3','skNote',2.4,1.6,'linear'),
*[tuple(x) for x in HS['A']],
('Religion','.ga>svg.wl','skWingL',4.8,1.5,'ease-in-out'),('Religion','.ga>svg.wr','skWingR',4.8,1.5,'ease-in-out'),('Religion','.ga>svg.wc','skSunGlow',4.8,1.5,'ease-in-out'),
*[tuple(x) for x in SO['A']],
('Stealth','.ga>svg.hd','skHide',5.0,0.2,'ease-in-out'),('Stealth','.ga>svg.ey','skEyes',5.0,0.2,'ease-in-out'),
('Survival','.ga','skPitch',5.4,2.2,'ease-out'),
]
for n,sel,an,d,o,e in A: css+=at(n,sel,'animation:%s %ss %s -%ss infinite'%(an,d,e,o))
css+='\n'.join(HS['kf'])+'\n'+'\n'.join(SO['kf'])+'\n'+'\n'.join(AT['kf'])+'\n'
css+='''}
@keyframes skTeeter{0%,62%,100%{transform:rotate(0)}10%{transform:rotate(6deg)}22%{transform:rotate(-5deg)}34%{transform:rotate(3.5deg)}46%{transform:rotate(-1.5deg)}}
@keyframes skTail{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(24deg)}}
@keyframes skPet{0%,70%,100%{transform:translate(0,0)}30%{transform:translate(-48%,30%)}45%{transform:translate(-40%,12%)}60%{transform:translate(4%,-10%)}}
@keyframes skTwk{0%,38%,100%{opacity:0;transform:scale(.2) rotate(0)}14%{opacity:1;transform:scale(1) rotate(45deg)}26%{opacity:.25;transform:scale(.5) rotate(70deg)}}
@keyframes skClimb{0%{transform:translateY(14%)}10%,16%{transform:translateY(9%) rotate(-2deg)}26%,32%{transform:translateY(3%) rotate(2deg)}42%,50%{transform:translateY(-3%) rotate(-1deg)}60%{transform:translateY(-3%)}70%,74%{transform:translateY(3%)}84%,88%{transform:translateY(9%)}100%{transform:translateY(14%)}}
@keyframes skFlip{0%{transform:perspective(160px) rotateY(0)}8%,50%{transform:perspective(160px) rotateY(180deg)}58%,100%{transform:perspective(160px) rotateY(360deg)}}
@keyframes skMouth{0%{transform:scaleY(1)}4%{transform:scaleY(-1)}54%,100%{transform:scaleY(1)}}
@keyframes skMouthM{0%{transform:scale(-1,1)}4%{transform:scale(-1,-1)}54%,100%{transform:scale(-1,1)}}
@keyframes skUnrollS{0%,6%{clip-path:inset(0 0 78% 0)}30%,84%{clip-path:inset(0 0 25% 0)}94%,100%{clip-path:inset(0 0 78% 0)}}
@keyframes skUnrollR{0%,6%{transform:translateY(-53%)}30%,84%{transform:translateY(0)}94%,100%{transform:translateY(-53%)}}
@keyframes skBeam{0%,56%,100%{transform:rotate(0)}12%{transform:rotate(11deg)}28%{transform:rotate(-8deg)}42%{transform:rotate(4deg)}}
@keyframes skPanR{0%,56%,100%{transform:translateY(0)}12%{transform:translateY(7%)}28%{transform:translateY(-5%)}42%{transform:translateY(2.5%)}}
@keyframes skPanL{0%,56%,100%{transform:translateY(0)}12%{transform:translateY(-7%)}28%{transform:translateY(5%)}42%{transform:translateY(-2.5%)}}
@keyframes skLoom{0%,44%,100%{transform:scale(1)}8%{transform:scale(.84)}16%{transform:scale(1.12)}19%{transform:scale(1.12) translateX(-4%)}22%{transform:scale(1.12) translateX(4%)}25%{transform:scale(1.12) translateX(-3%)}28%,34%{transform:scale(1.12)}}
@keyframes skSearch{0%,46%,100%{transform:none}10%{transform:translate(-12%,-8%) rotate(-6deg)}20%{transform:translate(12%,-10%) rotate(9deg)}30%{transform:translate(10%,9%)}38%{transform:translate(-9%,9%) rotate(-7deg)}}
@keyframes skLens{0%,16%,26%,100%{opacity:0;transform:scale(.3)}21%{opacity:1;transform:scale(1) rotate(35deg)}}
@keyframes skPestle{0%,44%,100%{transform:rotate(0)}8%,24%{transform:rotate(-13deg)}16%,32%{transform:rotate(11deg)}}
@keyframes skTrunk{0%,3%{transform:scaleY(.14)}32%,100%{transform:scaleY(1)}}
@keyframes skCrown{0%,18%{transform:scale(.3);opacity:0}30%{opacity:1}46%,100%{transform:scale(1);opacity:1}}
@keyframes skOwl{0%,58%,100%{transform:rotate(0)}10%,22%{transform:rotate(-14deg)}32%,44%{transform:rotate(12deg)}}
@keyframes skLyre{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes skNote{0%{opacity:0;transform:translate(-55%,70%) scale(.45)}15%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translate(15%,-40%) scale(1) rotate(12deg)}}
@keyframes skHandL{0%{transform:translateX(-100%);opacity:1}15%{transform:translateX(0);opacity:1}20%,82%{transform:translateX(0);opacity:0}87%{transform:translateX(0);opacity:1}100%{transform:translateX(-100%);opacity:1}}
@keyframes skHandR{0%{transform:translateX(100%);opacity:1}15%{transform:translateX(0);opacity:1}20%,82%{transform:translateX(0);opacity:0}87%{transform:translateX(0);opacity:1}100%{transform:translateX(100%);opacity:1}}
@keyframes skPF{0%,14%{opacity:0}19%,70%{opacity:1}76%,100%{opacity:0}}
@keyframes skShake{0%,24%{transform:translateY(0)}28%{transform:translateY(-7%)}32%{transform:translateY(5%)}36%{transform:translateY(-7%)}40%{transform:translateY(5%)}44%{transform:translateY(-5%)}48%,100%{transform:translateY(0)}}
@keyframes skRays{to{transform:rotate(360deg)}}
@keyframes skSunGlow{0%,60%,100%{filter:drop-shadow(0 1px 0 rgba(0,0,0,.55))}25%{filter:drop-shadow(0 0 5px rgba(255,246,222,.95))}}
@keyframes skLiftH{0%,18%{transform:translate(0,0)}9%{transform:translate(0,-5%)}27%{transform:translate(-8%,30%)}31%{transform:translate(-8%,30%) scale(.9)}45%{transform:translate(140%,-130%) scale(.9);opacity:1}46%,55%{transform:translate(140%,-130%) scale(.9);opacity:0}56%{opacity:1}70%{transform:translate(0,0) scale(1)}80%{transform:translate(0,-5%)}90%,100%{transform:translate(0,0)}}
@keyframes skLiftB{0%,56%{transform:translate(0,0);opacity:1}62%{transform:translate(0,-15%)}72%{transform:translate(55%,-70%);opacity:0}78%{transform:translate(0,0);opacity:0}88%,100%{transform:translate(0,0);opacity:1}}
@keyframes skHide{0%,10%,72%,100%{opacity:1}24%,58%{opacity:0}}
@keyframes skEyes{0%,10%,72%,100%{filter:drop-shadow(0 1px 0 rgba(0,0,0,.55))}24%,58%{filter:drop-shadow(0 0 3px rgba(255,246,222,.9))}}
@keyframes skPitch{0%,4%{transform:scale(1.15,.04)}12%{transform:scale(.95,1.1)}17%{transform:scale(1.02,.96)}22%,86%{transform:scale(1,1)}94%,100%{transform:scale(1.15,.04)}}
@keyframes skTreat{0%,100%{transform:translateY(0) rotate(-14deg)}50%{transform:translateY(-14%) rotate(10deg)}}
@keyframes skHeart{0%,8%{opacity:0;transform:translate(0,40%) scale(.4)}22%{opacity:1;transform:translate(-10%,0) scale(1)}55%{opacity:.9}75%,100%{opacity:0;transform:translate(-30%,-90%) scale(.9)}}
@keyframes skBallGlow{0%,100%{filter:drop-shadow(0 0 0 rgba(255,246,222,0))}50%{filter:drop-shadow(0 0 6px rgba(255,246,222,.95)) drop-shadow(0 0 2px rgba(255,255,255,.6))}}
@keyframes skTreeFade{0%{opacity:0}4%,86%{opacity:1}95%,100%{opacity:0}}
@keyframes skWingL{0%,52%,100%{transform:rotate(0)}12%,32%{transform:rotate(-12deg)}22%,42%{transform:rotate(3deg)}}
@keyframes skWingR{0%,52%,100%{transform:rotate(0)}12%,32%{transform:rotate(12deg)}22%,42%{transform:rotate(-3deg)}}
@keyframes skLeap{0%,6%{transform:translate(-93%,0) scaleX(1)}10%{transform:translate(-93%,0) scale(1.06,.86)}20%{transform:translate(0,-68%) scaleX(1)}30%{transform:translate(93%,0) scale(1.06,.86)}34%,42%{transform:translate(93%,0) scaleX(1)}46%,54%{transform:translate(93%,0) scaleX(-1)}58%{transform:translate(93%,0) scale(-1.06,.86)}68%{transform:translate(0,-68%) scaleX(-1)}78%{transform:translate(-93%,0) scale(-1.06,.86)}82%,90%{transform:translate(-93%,0) scaleX(-1)}94%,100%{transform:translate(-93%,0) scaleX(1)}}
@keyframes skStem{0%{clip-path:circle(24% at 4% 15%)}30%,88%{clip-path:circle(125% at 4% 15%)}97%,100%{clip-path:circle(24% at 4% 15%)}}
@keyframes skLfA{0%,24%{transform:scale(0)}34%,84%{transform:scale(1)}90%,100%{transform:scale(0)}}
@keyframes skLfB{0%,28%{transform:scale(0)}38%,84%{transform:scale(1)}90%,100%{transform:scale(0)}}
@keyframes skLfC{0%,32%{transform:scale(0)}42%,84%{transform:scale(1)}90%,100%{transform:scale(0)}}
@keyframes skEar{0%,62%,100%{transform:rotate(0)}68%{transform:rotate(-8deg)}74%{transform:rotate(4deg)}80%{transform:rotate(-3deg)}86%{transform:rotate(0)}}
@keyframes skWave{0%{opacity:0;transform:translateX(60px)}25%{opacity:1}75%{opacity:.85}100%{opacity:0;transform:translateX(-40px)}}
@keyframes skPL{0%{transform:translate(-70%,-21%);opacity:0}7%{opacity:1}14%{transform:translate(0,0);opacity:1}19%,70%{transform:translate(0,0);opacity:0}75%{transform:translate(0,0);opacity:1}82%{opacity:1}88%,100%{transform:translate(-70%,-21%);opacity:0}}
@keyframes skPR{0%{transform:translate(70%,-21%);opacity:0}7%{opacity:1}14%{transform:translate(0,0);opacity:1}19%,70%{transform:translate(0,0);opacity:0}75%{transform:translate(0,0);opacity:1}82%{opacity:1}88%,100%{transform:translate(70%,-21%);opacity:0}}
@keyframes skLiftC{0%,31%{transform:translate(0,0);opacity:1}45%{transform:translate(41%,-45%);opacity:1}46%{transform:translate(41%,-45%);opacity:0}52%{transform:translate(0,0);opacity:0}62%,100%{transform:translate(0,0);opacity:1}}
@keyframes skHA{0%{transform:translate(-75%,-60%);animation-timing-function:cubic-bezier(.35,.15,.35,1)}17%{transform:translate(0,0)}72%{transform:translate(0,0);animation-timing-function:cubic-bezier(.6,0,.8,.4)}90%,100%{transform:translate(-75%,-60%)}}
@keyframes skHB{0%{transform:translate(75%,-60%) rotate(-9deg);animation-timing-function:cubic-bezier(.35,.15,.35,1)}15%{transform:translate(6%,-5%) rotate(-9deg);animation-timing-function:ease-out}20%,70%{transform:translate(0,0) rotate(0)}74%{transform:translate(5%,-4%) rotate(-9deg);animation-timing-function:cubic-bezier(.6,0,.8,.4)}90%,100%{transform:translate(75%,-60%) rotate(-9deg)}}
@keyframes skHF{0%{transform:translate(75%,-60%) rotate(-9deg);animation-timing-function:cubic-bezier(.35,.15,.35,1)}15%{transform:translate(6%,-5%) rotate(-9deg);animation-timing-function:ease-out}20%,70%{transform:translate(0,0) rotate(0)}74%{transform:translate(5%,-4%) rotate(-9deg);animation-timing-function:cubic-bezier(.6,0,.8,.4)}90%,100%{transform:translate(75%,-60%) rotate(-9deg)}}
@keyframes skThief{0%,12%{transform:translate(72%,-62%);animation-timing-function:cubic-bezier(.25,.6,.35,1)}28%{transform:translate(0,0)}31%{transform:translate(0,1.5%) scale(.98)}35%{transform:translate(0,0) scale(1);animation-timing-function:cubic-bezier(.55,0,.75,.3)}56%,100%{transform:translate(78%,-84%)}}
@keyframes skLoot{0%,35%{transform:translate(0,0) rotate(0);opacity:1;animation-timing-function:cubic-bezier(.55,0,.75,.3)}40%{transform:translate(2%,-4%) rotate(-6deg)}56%{transform:translate(78%,-84%) rotate(9deg);opacity:1}57%,66%{transform:translate(0,-6%) scale(.92);opacity:0;animation-timing-function:ease-out}76%,100%{transform:translate(0,0) scale(1);opacity:1}}
/* bigger skill emblems */
@media (max-width:1180px){html body:not(#z) #skl .rowb .skico.skg2{width:46px!important;height:46px!important;flex:0 0 46px!important;min-width:46px}}
@media (min-width:1181px) and (max-width:1399px){html body:not([data-view="all"]):not(#z) .tome #skl.skcols .rowb .skico.skg2{width:42px!important;height:42px!important}}
@media (min-width:1400px){html body:not([data-view="all"]):not(#z) .tome #skl.skcols .rowb .skico.skg2{width:52px!important;height:52px!important}}
/* skill and ability menus pop out over the row they came from */
html body .pop.cover{margin-top:0!important;animation:popOut .2s cubic-bezier(.2,1.35,.4,1);transform-origin:24px 18px}
html body .pop.cover::before{display:none!important}
html body #skl.skcols .skcol:nth-child(n+5) .pop.cover,html body:not(#z) #abil.abil .ab.ab3:nth-child(n+5) .pop.cover{transform-origin:calc(100% - 24px) 18px}
html body #skl:not(.skcols){position:relative}
html body #skl .skinfo.cover{position:absolute!important;z-index:45;margin:0!important;box-sizing:border-box;background:linear-gradient(180deg,#f3e7c9,#e6d4ac)!important;border-radius:6px;box-shadow:inset 0 0 0 1px rgba(90,60,30,.35),0 14px 30px rgba(0,0,0,.45)!important;animation:popOut .2s cubic-bezier(.2,1.35,.4,1);transform-origin:30px 24px}
@keyframes popOut{from{opacity:0;transform:scale(.72)}to{opacity:1;transform:none}}
/* medallions: matte enamel in each ability's hue, a single antique gold rim */
html body:not(#z):not(#y) .skico.skg2{--m:#6a4a22;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--m) 86%,#fff) 0%,var(--m) 46%,color-mix(in srgb,var(--m) 52%,#000) 100%)!important;box-shadow:inset 0 0 0 1px #140a05,inset 0 0 0 2.5px #c9a24e,inset 0 0 0 3.5px rgba(20,10,5,.85),inset 0 0 9px rgba(0,0,0,.45)!important;border:0!important;outline:0!important}
html body:not(#z):not(#y) .skico.skg2.ab-STR{--m:#742424}
html body:not(#z):not(#y) .skico.skg2.ab-DEX{--m:#2c5642}
html body:not(#z):not(#y) .skico.skg2.ab-CON{--m:#7c4a22}
html body:not(#z):not(#y) .skico.skg2.ab-INT{--m:#2a4a72}
html body:not(#z):not(#y) .skico.skg2.ab-WIS{--m:#57305f}
html body:not(#z):not(#y) .skico.skg2.ab-CHA{--m:#6e5216}
html body:not(#z):not(#y) .skico.skg2::before,html body:not(#z):not(#y) .skico.skg2::after{display:none!important}
</style>
'''
(R_/'source/data/skill_emblems.js').write_text('var SK_G2='+json.dumps(T)+';',encoding='utf-8',newline='\n')
p=R_/'source/page.html';t=p.read_text('utf-8')
t,n=re.subn(r'<style id="round32">.*?</style>\n',lambda m:css,t,flags=re.S);assert n==1,n
p.write_text(t,encoding='utf-8',newline='\n');print('emblems written')
