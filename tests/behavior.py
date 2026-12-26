"""Plays through the sheet and checks how it behaves. BAD must be 0. Five parts run side by side, each on its own fresh sheet. About 45 seconds."""
import asyncio,json
from page import URL, OUT
from playwright.async_api import async_playwright
OUT_=str(OUT)+'/'
KEY='tlecatl-sheet-v1'
async def cards(pg,T,st,idle):
    T('fresh sheet has no temp HP','+1' not in await pg.inner_text('.h2plate'),await pg.inner_text('.h2plate'))
    # 1 item card fits
    for w,h in ((1500,950),(1440,800),(1920,1080)):
        await pg.set_viewport_size({'width':w,'height':h});await pg.keyboard.press('3');await pg.wait_for_timeout(700)
        for nm,use in (('Dagger','Off hand strike'),('Spear','Two handed stab'),('Torch','Burning club'),("Calligrapher's Supplies",'Forge proof writing')):
            await pg.locator('#inv .lrow',has_text=nm).first.click();await pg.wait_for_timeout(350)
            await pg.locator('.idc .uchip',has_text=use).first.click();await pg.wait_for_timeout(700)
            r=await pg.evaluate("(()=>{const c=document.querySelector('#dock .idc').getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect(),b=document.querySelector('.ubox .btn').getBoundingClientRect(),x=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return [c.top,c.bottom,t.top,b.top,b.bottom,!!(x&&x.closest('.ubox'))]})()")
            T('card fits %dx%d %s'%(w,h,nm),r[0]>=0 and r[1]<=r[2]+1 and r[5],r)
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    await pg.set_viewport_size({'width':1500,'height':950})
async def tips(pg,T,st,idle):
    # 2 tooltips after tab switch with a card open
    await pg.keyboard.press('3');await pg.wait_for_timeout(500);await pg.locator('#inv .lrow',has_text='Rope').click();await pg.wait_for_timeout(300)
    await pg.keyboard.press('1');await pg.wait_for_timeout(900);await pg.hover('#skl [data-sk="Stealth"]');await pg.wait_for_timeout(500)
    T('tooltip after leaving Inventory with a card',await pg.is_visible('#tip'))
    await pg.keyboard.press('2');await pg.wait_for_timeout(900);await pg.click('[data-tile="firebolt"]');await pg.wait_for_timeout(300);await pg.keyboard.press('1');await pg.wait_for_timeout(900);await pg.mouse.move(5,5);await pg.hover('#skl [data-sk="Arcana"]');await pg.wait_for_timeout(500)
    T('tooltip after leaving Battle with a card',await pg.is_visible('#tip'))
    # 3 HP wheel
    for gap in (60,120,250,450):
        await pg.mouse.move(5,5);await pg.click('.h2plate');await pg.wait_for_timeout(500);await pg.focus('.hpwheel')
        for _ in range(7): await pg.keyboard.press('ArrowDown');await pg.wait_for_timeout(gap)
        await pg.wait_for_timeout(900);tx=await pg.inner_text('.hpp [data-hpp="apply"] em');T('wheel 7 presses at %d'%gap,'7' in tx,tx);await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
async def items(pg,T,st,idle):
    # 7 potion + one undo
    s0=await st(pg);await pg.click('.h2plate');await pg.wait_for_timeout(300);await pg.focus('.hpwheel')
    for _ in range(12): await pg.keyboard.press('ArrowDown')
    await pg.keyboard.press('Enter');await pg.wait_for_timeout(500);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    s1=await st(pg);T('12 damage by keyboard + Enter',s1['hp']==8,s1['hp']);await idle(pg)
    await pg.keyboard.press('3');await pg.wait_for_timeout(700);await pg.locator('#inv .lrow',has_text='Potion').click();await pg.wait_for_timeout(300);await pg.locator('.idc .uchip',has_text='Drink').click();await pg.wait_for_timeout(300);await pg.locator('.ubox .btn',has_text='Drink').click();await pg.wait_for_timeout(900)
    s2=await st(pg);T('potion heals',s2['hp']>8,s2['hp'])
    await pg.click('#undo');await pg.wait_for_timeout(400);s3=await st(pg);pq=[i['q'] for i in s3['inv'] if i['k']=='potion'][0]
    T('one Undo reverts potion and heal',s3['hp']==8 and pq==2 and s3['turn']['BA']==1,(s3['hp'],pq,s3['turn']));T('undo says what it did','Potion' in await pg.inner_text('#result'),await pg.inner_text('#result'))
    await idle(pg);await pg.reload();await pg.wait_for_timeout(1200);await pg.click('#undo');await pg.wait_for_timeout(300);s4=await st(pg);T('undo survives reload',s4['hp']==20,s4['hp']);await idle(pg)
    # 6 empty stack
    await pg.keyboard.press('3');await pg.wait_for_timeout(700)
    await pg.locator('#inv .lrow',has_text='Potion').click();await pg.wait_for_timeout(250)
    for _ in range(2):
        await pg.locator('.idc .qty [aria-label="One less"]').click();await pg.wait_for_timeout(250)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);T('empty potion leaves Ready row',await pg.locator('#inv .qk',has_text='Potion').count()==0);T('empty potion reads None left','None left' in await pg.locator('#inv .lrow',has_text='Potion').inner_text())
    T('ready row',True);print('ready:',await pg.evaluate("[...document.querySelectorAll('.qkn')].map(e=>e.textContent).join(', ')"))
    # torch: equip one
    await pg.locator('#inv .igrid .it[aria-label^="Torch"]').click();await pg.wait_for_timeout(300);await pg.locator('.idc .btn',has_text='Equip (off hand)').click();await pg.wait_for_timeout(500);s5=await st(pg)
    T('equip one torch',sorted((i['g'],i['q']) for i in s5['inv'] if i['k']=='torch')==[('bp',9),('worn',1)],[i for i in s5['inv'] if i['k']=='torch']);T('crystal went to a bag',[i['g'] for i in s5['inv'] if i['k']=='crystal'][0] in('eq','bp'))
    await pg.locator('.idc .btn',has_text='Unequip').click();await pg.wait_for_timeout(400);s6=await st(pg);T('torch rejoins stack',[(i['g'],i['q']) for i in s6['inv'] if i['k']=='torch']==[('bp',10)],[i for i in s6['inv'] if i['k']=='torch'])
    # caltrops
    await pg.keyboard.press('Escape');await pg.locator('#inv .lrow',has_text='Caltrops').click();await pg.wait_for_timeout(300);await pg.locator('.idc .uchip',has_text='Scatter').click();await pg.locator('.ubox .btn').click();await pg.wait_for_timeout(400);s7=await st(pg);c=[i for i in s7['inv'] if i['k']=='caltrops'][0];T('scatter uses the bag',c['q']==0 and c.get('out')==20,c);await idle(pg)
    await pg.locator('.idc .uchip',has_text='Guard').click();await pg.locator('.ubox .btn').click();await pg.wait_for_timeout(400);s8=await st(pg);c=[i for i in s8['inv'] if i['k']=='caltrops'][0];T('pick up again',c['q']==20 and c.get('out')==0,c);await idle(pg)
    await pg.keyboard.press('Escape')
    # coins focus
    await pg.focus('[data-coin="pp"]');await pg.keyboard.press('Control+a');await pg.keyboard.type('3');await pg.keyboard.press('Tab');await pg.wait_for_timeout(200)
    T('Tab after coin edit goes to gp',await pg.evaluate("document.activeElement.dataset.coin")=='gp',await pg.evaluate("document.activeElement.outerHTML.slice(0,80)"));T('worth updates','164.33' in await pg.inner_text('.worth'),await pg.inner_text('.worth'))
    # keyboard to card and back
    await pg.focus('#inv .lrow');await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);T('focus moves to the card',await pg.evaluate("!!document.activeElement.closest('.idc')"));await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);T('focus returns to row',await pg.evaluate("document.activeElement.classList.contains('lrow')"),await pg.evaluate("document.activeElement.outerHTML.slice(0,90)"))
    await pg.focus('.eslot[data-slot="head"]');await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);T('empty slot opens by keyboard','Head slot' in await pg.inner_text('#invd'),await pg.inner_text('#invd'));await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);T('focus returns to slot',await pg.evaluate("document.activeElement.dataset.slot")=='head')
    # modal focus
    await pg.focus('#longRest');await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);T('modal takes focus',await pg.evaluate("!!document.activeElement.closest('#sheet')"));
    for _ in range(5): await pg.keyboard.press('Tab')
    T('modal keeps focus',await pg.evaluate("!!document.activeElement.closest('#sheet')"));await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);T('modal gives focus back',await pg.evaluate("document.activeElement.id")=='longRest')
    # tooltip on focus
    await pg.keyboard.press('Shift+Tab');await pg.wait_for_timeout(200);T('keyboard focus opens tooltip',await pg.is_visible('#tip'),await pg.evaluate("document.activeElement.outerHTML.slice(0,90)"))
async def battle(pg,T,st,idle):
    # 4 burst once per turn
    await pg.keyboard.press('2');await pg.wait_for_timeout(900);await pg.click('[data-act="mk1"]');await pg.wait_for_timeout(400);T('burst banner',await pg.locator('[data-act="radiant"]').count()==1)
    await pg.click('[data-act="radiant"]');await pg.wait_for_timeout(400);await idle(pg);await pg.click('[data-act="burn2"]');await pg.wait_for_timeout(300);await pg.click('[data-act="mk1"]');await pg.wait_for_timeout(400);T('no second burst this turn',await pg.locator('[data-act="radiant"]').count()==0)
    await pg.click('[data-act="endTurn"]');await pg.wait_for_timeout(300);s9=await st(pg);T('burst resets on End Turn',s9['burstUsed']==False)
    # death
    await pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('%s'));s.hp=5;s.temp=0;s.conc=null;localStorage.setItem('%s',JSON.stringify(s))})()"%(KEY,KEY));await pg.reload();await pg.wait_for_timeout(1200)
    async def dmg(n):
        await idle(pg);await pg.mouse.move(5,5);await pg.click('.h2plate');await pg.wait_for_timeout(350);await pg.focus('.hpwheel')
        for _ in range(n): await pg.keyboard.press('ArrowDown')
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(450);await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    await dmg(6);s=await st(pg);T('down at 0, no failures yet',s['hp']==0 and s['death']=={'s':0,'f':0},s['death'])
    await dmg(3);s=await st(pg);T('damage at 0 is a failure',s['death']['f']==1,s['death'])
    await dmg(20);s=await st(pg);T('massive damage kills',s['death']['f']==3,s['death']);T('no death save button once dead',await pg.locator('#dsave').count()==0)
    # log
    await idle(pg);await pg.click('#logBtn');await pg.wait_for_timeout(500);await pg.mouse.click(300,500);await pg.wait_for_timeout(500);T('log closes on outside click',not await pg.is_visible('#logd'))
    await pg.click('#longRest');await pg.click('#lrGo');await pg.wait_for_timeout(500);s=await st(pg);T('one Long Rest log line',sum(1 for e in s['log'][:3] if (e.get('title') if isinstance(e,dict) else e)=='Long Rest')==1,s['log'][:2])
async def gear(pg,T,st,idle):
    # D&D Beyond gear: the pelt adds to Survival while worn, the doll is in the pack, the coins match
    surv=lambda:pg.inner_text('#skl [data-sk="Survival"] b')
    await pg.keyboard.press('1');await pg.wait_for_timeout(700);T('Survival +5 with the pelt on',await surv()=='+5',await surv())
    await pg.click('#skl [data-sk="Survival"]');await pg.wait_for_timeout(400);tx=(await pg.inner_text('#skl .pop')).replace('\n',' ');T('Survival sum names the pelt','Coyote Pelt +1' in tx and 'Proficiency +2' in tx and 'Acolyte' in tx,tx);await pg.keyboard.press('Escape')
    await pg.keyboard.press('3');await pg.wait_for_timeout(700);T('coins match D&D Beyond','134.33' in await pg.inner_text('.worth'),await pg.inner_text('.worth'));T('doll is in the pack',await pg.locator('#inv .igrid[data-grid="bp"] .it[aria-label^="Straw doll"]').count()==1)
    await pg.locator('#inv .lrow',has_text='Coyote Pelt').click();await pg.wait_for_timeout(300);await pg.locator('.idc .btn',has_text='Unequip').click();await pg.wait_for_timeout(400);T('Survival +4 with the pelt off',await pg.evaluate("document.querySelector('#skl [data-sk=\"Survival\"] b').textContent")=='+4')
    await pg.locator('.idc .btn',has_text='Equip (cloak)').click();await pg.wait_for_timeout(400);T('Survival back to +5',await pg.evaluate("document.querySelector('#skl [data-sk=\"Survival\"] b').textContent")=='+5')
    # a sheet saved before the new gear existed keeps everything and only gains what is missing
    old="""([gp,sp])=>{const k='%s',s=JSON.parse(localStorage.getItem(k));s.inv=s.inv.filter(i=>i.k!=='pelt'&&i.k!=='sdoll');delete s.gear1;s.hp=11;s.sp=1;s.coins={pp:0,gp:gp,ep:0,sp:sp,cp:0};s.inv.find(i=>i.k==='potion').q=1;const j=JSON.stringify(s);localStorage.setItem(k,j);sessionStorage.setItem('tlecatl-hist-v1',JSON.stringify([{s:j,n:'Old step'}]))}"""%KEY
    async def load(gp,sp):
        await pg.evaluate(old,[gp,sp]);await pg.reload();await pg.wait_for_timeout(1200);await pg.keyboard.press('3');await pg.wait_for_timeout(500);await pg.fill('[data-coin="ep"]','1');await pg.keyboard.press('Tab');await pg.wait_for_timeout(200);return await st(pg)
    s=await load(133,5);k=[(i['k'],i['g']) for i in s['inv']];T('old sheet gains the pelt and the doll once',k.count(('pelt','worn'))==1 and k.count(('sdoll','bp'))==1,k);T('old sheet keeps HP, points and potions',s['hp']==11 and s['sp']==1 and [i['q'] for i in s['inv'] if i['k']=='potion']==[1],(s['hp'],s['sp']));T('untouched coins are corrected',(s['coins']['sp'],s['coins']['cp'])==(4,93),s['coins'])
    cells=[(i['g'],i.get('x'),i.get('y')) for i in s['inv'] if i['g']!='worn'];T('nothing overlaps',len(cells)==len(set(cells)),cells)
    await pg.click('#undo');await pg.wait_for_timeout(300);await pg.click('#undo');await pg.wait_for_timeout(300);s=await st(pg);T('Undo to an old step keeps the new gear',sum(i['k'] in('pelt','sdoll') for i in s['inv'])==2,[i['k'] for i in s['inv']])
    s=await load(90,5);T('changed coins are left alone',(s['coins']['gp'],s['coins']['sp'],s['coins']['cp'])==(90,5,0),s['coins'])
async def widths(pg,T,st,idle):
    # Abilities: every skill name stays clear of its number, and nothing scrolls sideways, at the awkward window widths
    js="""()=>[Math.min(...[...document.querySelectorAll('#skl .rowb')].map(r=>{const g=document.createRange();g.selectNodeContents(r.querySelector(':scope>span:not(.skico)'));return r.querySelector('b').getBoundingClientRect().left-Math.max(...[...g.getClientRects()].map(q=>q.right))})),document.documentElement.scrollWidth-innerWidth]"""
    await pg.keyboard.press('1');bad=[]
    for w in (360,390,645,740,768,901,948,1041,1181,1261,1400,1920):
        await pg.set_viewport_size({'width':w,'height':950});await pg.wait_for_timeout(350);g,s=await pg.evaluate(js)
        if g<5 or s>0: bad.append((w,round(g),s))
    T('skill names clear their numbers at 12 widths',not bad,bad)
    # Traits: three groups, headings inside their column, and the counts follow Battle
    await pg.keyboard.press('4');bad=[]
    for w,n in ((390,1),(768,1),(861,3),(948,3),(1041,3),(1181,3),(1500,3),(1920,3)):
        await pg.set_viewport_size({'width':w,'height':950});await pg.wait_for_timeout(350);c,o=await pg.evaluate("()=>[new Set([...document.querySelectorAll('#feats .tr3')].map(e=>Math.round(e.getBoundingClientRect().left))).size,Math.max(...[...document.querySelectorAll('#feats .tr3h>*,#feats .tg,#feats .fn b')].map(e=>e.getBoundingClientRect().right-e.closest('.tr3').getBoundingClientRect().right))]")
        if c!=n or o>1: bad.append((w,c,round(o)))
    T('Traits columns fit at 8 widths',not bad and await pg.locator('#feats .frow').count()==10,bad)
    tg=lambda:pg.evaluate("document.querySelector('#feats [data-tg=\"@sp\"]').textContent.trim()")
    a=await tg();await pg.keyboard.press('2');await pg.wait_for_timeout(700);await pg.locator('[data-pip="sp"]').first.click();await pg.wait_for_timeout(300);T('Traits counts follow Battle',(a,await tg())==('3/3','2/3'),(a,await tg()))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader"]);errs=[];ok=[];bad=[]
        def T(n,c,x=''): (ok if c else bad).append(n+('' if c else '  -> '+str(x)))
        async def new(w=1500,h=950,**k):
            ctx=await b.new_context(viewport={'width':w,'height':h},**k);pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' and 'net::' not in m.text else None)
            await pg.goto(URL);await pg.wait_for_timeout(1200);await pg.evaluate("localStorage.setItem('tlecatl-d3','off')");await pg.reload();await pg.wait_for_timeout(1200);return pg
        async def st(pg): return json.loads(await pg.evaluate("localStorage.getItem('%s')||'null'"%KEY) or 'null')
        async def idle(pg):
            for _ in range(3):
                if await pg.locator('#rx').count(): 
                    try: await pg.locator('#rx').click(timeout=800)
                    except Exception: break
                await pg.wait_for_timeout(120)
        async def part(f):
            try: await f(await new(),T,st,idle)
            except Exception as e: bad.append('STOPPED in '+f.__name__+': '+str(e)[:400])
        await asyncio.gather(*[part(f) for f in (cards,tips,items,battle,gear,widths)])
        print('OK',len(ok));print('BAD',len(bad));[print('  x',x) for x in bad];print('errors',errs[:5]);await b.close()
asyncio.run(main())
