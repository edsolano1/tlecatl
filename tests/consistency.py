"""One look for the whole sheet: every visible word, number and icon has to come from the same short list.
Fonts: Cinzel for titles, Alegreya Sans for numbers, labels and buttons, Spectral italic for descriptions.
Text sizes, weights, letter spacing and icon sizes are the lists below. BAD must be 0."""
import sys,json,asyncio,collections
sys.path.insert(0,__file__.rsplit('consistency.py',1)[0] or '.')
from page import URL
from playwright.async_api import async_playwright
TEXT=[12,14,16,18,22,28,40]
ICON=[12,16,20,24,32,40]
# pictures, not icons: spell and item art, skill emblems, the character, dice and the tab banners
ART='.hxh,.skico,.art3d,.artw,.it,.qki,.lmi,.ibig,.dico,.pdoll,.dfig,.abwm,.die,.bm,.rci,.lei,.fic,.dice,.dcell,.drow,.wax,.seal,.cc3name,#floatres,#d3,.fxl'
JS=r"""([TEXT,ICON,ART])=>{const bad=[];let n=0;const see=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true});
const at=e=>{let p=[];for(let x=e;x&&x!==document.body&&p.length<3;x=x.parentElement){p.unshift(x.id?'#'+x.id:x.tagName.toLowerCase()+(typeof x.className==='string'&&x.className.trim()?'.'+x.className.trim().split(/\s+/)[0]:''));if(x.id)break}return p.join(' ')};
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){const s=t.textContent.trim(),e=t.parentElement;if(!s||e.closest('svg,script,style,noscript')||!see(e))continue;const g=document.createRange();g.selectNodeContents(t);const b=g.getBoundingClientRect();if(b.width<1)continue;
 const c=getComputedStyle(e),f=c.fontFamily.split(',')[0].replace(/["']/g,''),z=parseFloat(c.fontSize),W=c.fontWeight,why=[];n++;
 if(!['Cinzel','Alegreya Sans','Spectral'].includes(f))why.push('font '+f);
 if(!TEXT.includes(z))why.push('size '+z);
 if(W!=='400'&&W!=='700')why.push('weight '+W);
 if(c.letterSpacing!=='normal'&&parseFloat(c.letterSpacing)!==0)why.push('spacing '+c.letterSpacing);
 if(c.textTransform!=='none')why.push(c.textTransform);
 if(f==='Cinzel'&&(z<14||W!=='700'||c.fontStyle==='italic'))why.push('title style '+z+' '+W);
 if(f==='Cinzel'&&/^[^a-z]*\d[^a-z]*$/i.test(s))why.push('number in the title font');
 if(f==='Spectral'&&(c.fontStyle!=='italic'||W!=='400'))why.push('note style '+c.fontStyle+' '+W);
 if(f==='Alegreya Sans'&&c.fontStyle==='italic')why.push('italic label');
 if(f==='Spectral'&&e.closest('button'))why.push('note font on a button');
 if(!c.fontVariantNumeric.includes('lining'))why.push('old style numbers');
 if(why.length)bad.push(at(e)+' "'+s.slice(0,22)+'": '+why.join(', '))}
document.querySelectorAll('svg').forEach(e=>{if(e.parentElement.closest('svg')||e.closest(ART)||!see(e))return;const r=e.getBoundingClientRect(),z=Math.round(parseFloat(getComputedStyle(e).width)*10)/10;if(r.width<1)return;n++;if(!ICON.includes(z))bad.push(at(e.parentElement)+' icon '+z)});
return [n,bad]}"""
STATES={'':None,'hurt':{'hp':12,'temp':5,'conds':['Prone','Poisoned'],'conc':'Guidance','concLeft':7,'burst':True,'innateOn':True,'innRounds':8},'down':{'hp':0,'death':{'s':1,'f':2}},
 'grown':{'ups':[{'hp':4,'how':'avg','ab':['CHA','CHA']}]+[{'hp':4,'how':'avg'}]*4,'learn':[{'lv':4,'n':x} for x in('Mage Armor','Shield','Flaming Sphere','Chromatic Orb','Fireball')],'hp':40,'mage':1,'act':{'shield':1}}}
async def main():
    B=collections.OrderedDict();count=[0];errs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader"])
        async def one(n,w,h,touch,state):
            c=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,reduced_motion='reduce');g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)));g.set_default_timeout(6000)
            await g.add_init_script("localStorage.setItem('tlecatl-d3','off')"+(";if(!localStorage.getItem('tlecatl-sheet-v1'))localStorage.setItem('tlecatl-sheet-v1',"+json.dumps(json.dumps(STATES[state]))+")" if state else ''))
            await g.goto(URL);await g.wait_for_timeout(1300)
            async def look(x):
                await g.wait_for_timeout(420);k,bad=await g.evaluate(JS,[TEXT,ICON,ART]);count[0]+=k
                for q in bad:B.setdefault(q,[]).append(f'{n}{state and " "+state} {x}')
            async def esc():
                await g.keyboard.press('Escape');await g.wait_for_timeout(120)
            async def tap(q):await g.evaluate("q=>document.querySelector(q).click()",q)
            for k,v in(('1','Abilities'),('2','Battle'),('3','Inventory'),('4','Traits')):
                await g.keyboard.press(k);await g.wait_for_timeout(600);await look(v)
                if state=='down':continue
                if v=='Abilities':
                    await tap('#abil [data-absel]');await look('ability');await esc();await tap('#skl [data-sk="Insight"]');await look('skill');await esc()
                if v=='Battle':
                    for s in('spear','cure','cbolt','sray','flife') if not state else('cbolt',):
                        await tap(f'[data-tile={s}]');await look('card '+s);await esc()
                    if not state:
                        await tap('[data-tile=firebolt]');await g.wait_for_timeout(250);await tap('[data-cast=go]');await look('attack roll');await tap('#ract .btn');await look('Empower');await tap('#ract .btn:last-child');await look('damage');await esc();await tap('#rx')
                    await tap('#rtok');await look('Reaction');await esc()
                    await tap('#hud2 .h2plate');await look('Hit points');await esc()
                    if state!='down':
                        await tap('#hud2 .hitb');await tap('[data-hk="9"]');await look('Got hit');await tap('#hitp [data-hit=type]');await look('damage type');await tap('#hitp [data-ht=fire]');await look('Fire, halved');await tap('#hitp [data-hit="dmg"]');await look('the hit');await tap('[data-hx=go]');await look('after the hit');await tap('#hitp [data-hit="save"]') if await g.locator('#hitp [data-hit="save"]').count() else None;await g.wait_for_timeout(3200);await look('react');await esc()
                    if not state:
                        for t in('A','BA','MV'):await tap('#turn .tok.'+t);await look(t+' panel');await esc()
                        await tap('#turn .tok.A');await tap('[data-do=more]');await look('all actions');await tap('[data-do=search]');await look('Search');await tap('[data-do=back]');await tap('[data-do=ready]');await look('Ready');await tap('[data-do="ready:firebolt"]');await look('ready, asked');await g.wait_for_timeout(320);await tap('[data-do=go]');await look('readied');await tap('[data-act=endTurn]');await look('others play');await tap('[data-act=myTurn]')
                if v=='Inventory' and not state:
                    await tap('#inv .qk:nth-child(3)');await look('item');await tap('#invd .uchip');await look('item use');await esc();await tap('.eslot:not(.full)');await look('empty slot');await esc();await tap('.ivall');await look('list')
            if state=='grown':
                await tap('[data-tile=b_flamingsphere]');await look('new spell card');await esc();await tap('#lvlBtn');await look('level, grown');await esc();await tap('#turn .tok.R');await look('Reaction, grown');await esc()
            if state:return
            await tap('#turn .tok.A');await tap('[data-do=hide]');await look('Hide, asked');await esc();await tap('[data-die="6"]');await tap('[data-die="20"]');await tap('[data-pool=bon]');await look('dice picked');await tap('[data-pool=go]');await g.wait_for_timeout(1500);await look('dice rolled');await esc();await tap('#hud2 .k-init');await look('Initiative, asked');await esc()
            await tap('[data-view=inv]');await tap('.addit');await look('new item');await tap('#ownP');await look('item pictures');await g.evaluate("document.querySelector('#ownN').value='Ember ring'");await tap('[data-own=save]');await look('item added');await esc();await tap('#ddbBtn');await tap('.ddbr');await look('list, one in');await tap('[data-ddb=all]');await look('end session');await esc();await tap('[data-view=combat]')
            await tap('#syBtn');await look('your sheet');await tap('[data-sy=paste]');await look('paste a sheet');await esc()
            await tap('#lvlBtn');await tap('[data-lu=start]');await look('level up HP');await tap('[data-lu="hp:avg"]');await tap('[data-lu=next]');await tap('[data-lu="ab:CHA"]');await look('level up scores');await tap('[data-lu="mode:feat"]');await look('level up feat');await tap('[data-lu="mode:two"]');await tap('[data-lu="ab:CHA"]');await tap('[data-lu=next]');await tap('#sheet [data-li]');await look('level up cantrip');await tap('[data-lu=next]');await look('level up spells');await tap('[data-lu=own]');await look('write one in');await tap('[data-lu=back]');await tap('[data-lu="swap:p"]');await look('trade');await tap('[data-lu=back]');await tap('[data-lu=next]');await look('level up end');await esc()
            for q,x in(('#shortRest','Short Rest'),('#longRest','Long Rest'),('#lvlBtn','level'),('#logBtn','log'),('#ddbBtn','D&D Beyond')):
                await tap(q);await look(x);await esc()
        await asyncio.gather(*[one(n,w,h,t,s) for n,w,h,t in(('computer',1500,950,False),('tablet',900,1100,False),('phone',390,844,True)) for s in STATES])
        await b.close()
    for q,x in B.items():print('BAD',q,'|',', '.join(sorted(set(x))[:3]))
    print('page errors',errs);print('CHECKED',count[0],'BAD',len(B)+len(errs))
asyncio.run(main())
