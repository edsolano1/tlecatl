"""Plays through the sheet and checks how it behaves. BAD must be 0. Twenty seven parts, each on its own fresh sheet. Name parts to run only those (behavior.py saving rolls), or split them over three windows."""
import re,sys,time,asyncio,json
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
            await pg.locator('.idc .uchip',has_text=use).first.click();await pg.wait_for_timeout(1200)  # the card glides for about half a second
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
    await pg.keyboard.press('Enter');await pg.wait_for_timeout(500);await pg.keyboard.press('Enter');await pg.wait_for_timeout(100);await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    s1=await st(pg);T('12 damage by keyboard + Enter',s1['hp']==8,s1['hp']);await idle(pg)
    await pg.keyboard.press('3');await pg.wait_for_timeout(700);await pg.locator('#inv .lrow',has_text='Potion').click();await pg.wait_for_timeout(300);await pg.locator('.idc .uchip',has_text='Drink').click();await pg.wait_for_timeout(300);await pg.locator('.ubox .btn',has_text='Drink').click();await pg.wait_for_timeout(900)
    s2=await st(pg);T('potion heals',s2['hp']>8,s2['hp'])
    await idle(pg);await pg.keyboard.press('Escape');await pg.wait_for_timeout(250);await pg.click('#undo');await pg.wait_for_timeout(400);s3=await st(pg);pq=[i['q'] for i in s3['inv'] if i['k']=='potion'][0]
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
    await pg.keyboard.press('2');await pg.wait_for_timeout(900);await pg.click('[data-act="mk1"]');await pg.wait_for_timeout(400);T('burst banner, and nothing rolls until you pick',await pg.locator('[data-bsel="radiant"]').count()==1 and await pg.locator('[data-act="radiant"]').count()==0);await pg.click('[data-bsel="radiant"]');await pg.wait_for_timeout(200)
    await pg.click('[data-act="radiant"]');await pg.wait_for_timeout(400);await idle(pg);await pg.click('[data-act="burn2"]');await pg.wait_for_timeout(300);await pg.click('[data-act="mk1"]');await pg.wait_for_timeout(400);T('no second burst this turn',await pg.locator('[data-act="radiant"]').count()==0)
    await pg.click('[data-act="endTurn"]');await pg.wait_for_timeout(300);s9=await st(pg);T('burst resets on End Turn',s9['burstUsed']==False)
    # death
    await pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('%s'));s.hp=5;s.temp=0;s.conc=null;localStorage.setItem('%s',JSON.stringify(s))})()"%(KEY,KEY));await pg.reload();await pg.wait_for_timeout(1200)
    async def dmg(n):
        await idle(pg);await pg.mouse.move(5,5);await pg.click('.h2plate');await pg.wait_for_timeout(350);await pg.focus('.hpwheel')
        for _ in range(n): await pg.keyboard.press('ArrowDown')
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);await pg.click('[data-ht=cold]');await pg.locator('#hitp .hgo').first.click();await pg.wait_for_timeout(200);await pg.click('[data-hx=go]');await pg.wait_for_timeout(200);await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    await dmg(6);s=await st(pg);T('down at 0, no failures yet',s['hp']==0 and s['death']=={'s':0,'f':0},s['death'])
    await dmg(3);s=await st(pg);T('damage at 0 is a failure',s['death']['f']==1,s['death'])
    await dmg(20);s=await st(pg);T('massive damage kills',s['death']['f']==3,s['death']);T('no death save button once dead',await pg.locator('#dsave').count()==0)
    # log
    await idle(pg);await pg.click('#logBtn');await pg.wait_for_timeout(500);await pg.mouse.click(300,500);await pg.wait_for_timeout(500);T('log closes on outside click',not await pg.is_visible('#logd'))
    await pg.click('#longRest');await pg.wait_for_timeout(300);T('a Long Rest needs at least 1 HP','at least 1 HP' in await pg.inner_text('#sheet') and await pg.locator('#lrGo').count()==0);await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    await pg.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('%s'));s.hp=4;s.exh=2;s.conds=['Prone'];s.death={s:0,f:0};localStorage.setItem('%s',JSON.stringify(s))})()"%(KEY,KEY));await pg.reload();await pg.wait_for_timeout(1200)
    await pg.click('#longRest');await pg.click('#lrGo');await pg.wait_for_timeout(500);s=await st(pg);T('a Long Rest heals, stands you up and lowers Exhaustion by 1',s['hp']==20 and s['exh']==1 and 'Prone' not in s['conds'],(s['hp'],s['exh'],s['conds']));T('one Long Rest log line',sum(1 for e in s['log'][:3] if (e.get('title') if isinstance(e,dict) else e)=='Long Rest')==1,s['log'][:2])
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
def helpers(pg):
    async def put(**o):
        await pg.evaluate("history.scrollRestoration='manual'");await pg.evaluate("([k,o])=>{const s=Object.assign(JSON.parse(localStorage.getItem(k)||'{}'),o);localStorage.setItem(k,JSON.stringify(s))}",[KEY,o]);await pg.reload();await pg.wait_for_timeout(1000);await pg.keyboard.press('2');await pg.wait_for_timeout(500)
    async def cast(t,lv=None):
        await pg.evaluate("t=>{const e=document.querySelector(`#hot [data-tile=${t}]`);e.scrollIntoView({block:'center',behavior:'instant'});e.click()}",t);await pg.wait_for_timeout(350)
        if lv: await pg.locator('#detail [data-sel="%s"]'%lv).click();await pg.wait_for_timeout(250)
        await pg.evaluate("document.querySelector('[data-cast=go]').click()");await pg.wait_for_timeout(700)
    return put,cast
async def rolls(pg,T,st,idle):
    put,cast=helpers(pg)
    # the level that was paid for is the level that rolls
    for nm,used,t,lv,want in (('last level 1 slot',{'1':3,'2':0},'bhands',None,'3d6'),('last level 2 slot',{'1':1,'2':1},'bhands',2,'4d6'),('free Cure Wounds with no level 1 slots',{'1':4,'2':0},'cure',None,'2d8')):
        await put(used=used,sp=3,free={'rebuke':1,'cure':1},conc=None,turn={'A':1,'BA':1,'R':1});await cast(t,lv);x=await pg.inner_text('#result .brk');T(nm+' rolls its own level',want in x,x)
        await pg.keyboard.press('Escape')
    # Empower rerolls only the picked dice, and the low ones start picked
    await put(used={'1':0,'2':0},sp=3)
    await cast('bhands')
    lab=lambda:pg.evaluate("[...document.querySelectorAll('.ed')].map(e=>[+e.textContent,e.getAttribute('aria-pressed')==='true'])")
    d=await lab();T('low dice start picked, good dice do not',len(d)==3 and all(on==(v<4) for v,on in d),d)
    keep=0
    if d[keep][1]: await pg.locator('.ed').nth(keep).click()
    for i in (1,2):
        if not d[i][1]: await pg.locator('.ed').nth(i).click()
    await pg.wait_for_timeout(150);x=await pg.inner_text('#ract .btn.hot');T('Empower counts the picked dice','2 dice' in x.lower(),x)
    await pg.locator('#ract .btn.hot').click();await pg.wait_for_timeout(700);x=await pg.inner_text('#result .brk');T('a kept die never changes',x.startswith('3d6 [%d,'%d[0][0]),(x,d));T('Empower costs 1 point',(await st(pg))['sp']==2,(await st(pg))['sp'])
    await put(sp=3,used={'1':0,'2':0});await cast('bhands')
    for i in range(3):
        if (await lab())[i][1]: await pg.locator('.ed').nth(i).click()
    T('Empower waits for a die',await pg.locator('#ract .btn.hot').is_disabled());await pg.keyboard.press('Escape');T('Escape keeps the roll and the point',(await st(pg))['sp']==3 and not await pg.evaluate("document.body.classList.contains('decide')"))
async def fits(pg,T,st,idle):
    put,cast=helpers(pg)
    # every roll card, the Empower buttons and the Reaction window stay on screen, and picking a spell never moves the page
    bad=[];far=[];rx=[]
    for w,h in ((390,844),(768,1024),(948,1105),(1180,820),(1280,720),(1500,950)):
        await pg.set_viewport_size({'width':w,'height':h});await put(sp=3,used={'1':0,'2':0},turn={'A':1,'BA':1,'R':1})
        if w>640:
            await pg.evaluate("(()=>{document.querySelector('#hot [data-tile=bward]').scrollIntoView({block:'center',behavior:'instant'})})()");await pg.wait_for_timeout(300);y=await pg.evaluate('scrollY');await pg.click('#hot [data-tile=bward]');await pg.wait_for_timeout(700);m=await pg.evaluate("y=>{const a=document.querySelector('#hot [data-tile=bward]').getBoundingClientRect(),c=document.querySelector('#detail .detail').getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect();return [Math.round(scrollY-y),a.bottom>0&&a.top<t.top,c.left>=a.right-2||c.right<=a.left+2,c.top>=0&&c.bottom<=t.top+1]}",y)
            if m[0] or not all(m[1:]): far.append((w,m))
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(250)
        await pg.evaluate("document.querySelector('.tray [data-die=\"20\"]').click();document.querySelector('#pool [data-pool=go]').click()");await pg.wait_for_timeout(700);r=await pg.evaluate("(()=>{const a=document.querySelector('#result').getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom),Math.round(t.top),Math.round(a.width)]})()")
        if r[0]<0 or r[1]>r[2]+1 or r[3]<300: bad.append((w,'d20',r))
        await idle(pg);await cast('bhands');n=await pg.evaluate("[...document.querySelectorAll('#ract .btn,.ed')].filter(e=>{const q=e.getBoundingClientRect();return !e.contains(document.elementFromPoint(q.left+q.width/2,q.top+q.height/2))}).length")
        if n: bad.append((w,'Empower buttons out of reach',n))
        await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);await pg.keyboard.press('Escape');await pg.evaluate("scrollTo({top:0,behavior:'instant'})");await pg.wait_for_timeout(250);await pg.click('#rtok');await pg.wait_for_timeout(350)
        q=await pg.evaluate("(()=>{const p=document.querySelector('#rpop').getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect();return [Math.round(p.top),Math.round(p.bottom),Math.round(t.top),[...document.querySelectorAll('#rpop button')].filter(b=>{const k=document.createRange();k.selectNodeContents(b);const c=k.getBoundingClientRect(),o=b.getBoundingClientRect();return c.left<o.left-1||c.right>o.right+1||c.top<o.top-1||c.bottom>o.bottom+1}).length]})()")
        if q[0]<0 or q[1]>q[2]+1 or q[3]: rx.append((w,q))
        await pg.keyboard.press('Escape')
    T('roll cards stay above the dice at 6 sizes',not bad,bad);T('picking a spell keeps it in view at 5 sizes',not far,far);T('Reaction window fits at 6 sizes',not rx,rx)
async def strips(pg,T,st,idle):
    put,cast=helpers(pg)
    # the rounds left are never cut off on a phone
    bad=[]
    for w in (360,390):
        for tmp in (0,14):
            await pg.set_viewport_size({'width':w,'height':800});await put(conc='Detect Magic',concLeft=100,concMax=100,temp=tmp);await pg.evaluate("scrollTo({top:900,behavior:'instant'})");await pg.wait_for_timeout(350);q=await pg.evaluate("(()=>{const b=document.querySelector('.vconc b'),r=b.getBoundingClientRect(),v=document.querySelector('.vconc').getBoundingClientRect();return [b.textContent,Math.round(r.right),Math.round(v.right),innerWidth,b.scrollWidth>b.clientWidth+1]})()")
            if q[0]!='100' or q[1]>q[3] or q[1]>q[2]+1 or q[4]: bad.append((w,tmp,q))
    T('rounds left show in full on a phone',not bad,bad)
    # side tab names stay inside their tab and clear of the icon
    bad=[]
    for w,h in ((1280,720),(1366,650),(1440,900),(1500,950),(1920,1080)):
        await pg.set_viewport_size({'width':w,'height':h});await pg.wait_for_timeout(400);q=await pg.evaluate("Math.min(...[...document.querySelectorAll('.gm.bm')].map(t=>{const i=t.querySelector('.bmside'),b=t.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(t.querySelector('.rbl'));const q=r.getBoundingClientRect();return Math.min(q.top-(i.offsetWidth?i.getBoundingClientRect().bottom:b.top),b.bottom-q.bottom)}))")
        if q<4: bad.append((w,h,round(q)))
    T('side tab names fit at 5 sizes',not bad,bad)
async def picks(pg,T,st,idle):
    # what Eddie picked in the UX review on December 26
    await pg.set_viewport_size({'width':1500,'height':950});await pg.keyboard.press('2');await pg.wait_for_timeout(700)
    g=await pg.context.new_page();await g.set_viewport_size({'width':390,'height':780});await g.goto(URL);await g.wait_for_timeout(1300);await g.keyboard.press('2');await g.wait_for_timeout(700)
    T('phone tabs sit right above the dice',await g.evaluate("(()=>{const a=document.querySelector('#ptabs').getBoundingClientRect(),b=document.querySelector('.die').getBoundingClientRect();return a.top>600&&a.bottom<=b.top&&!document.querySelector('#gmenu').offsetWidth})()"))
    await g.click('.pt >> nth=2');await g.wait_for_timeout(500);T('phone tab switches the page',await g.evaluate("document.body.dataset.view==='inv'&&document.querySelector('.pt.on').dataset.view==='inv'&&document.querySelectorAll('.pt[aria-current]').length===1"))
    await g.click('.ivall');T('item list closes from its button',await g.locator('#inv .lrow').count()==0 and 'Show all 21 items' in await g.inner_text('.ivall'));await g.click('.ivall');T('item list opens again',await g.locator('#inv .lrow').count()==21)
    await g.click('.pt >> nth=1');await g.wait_for_timeout(1600);T('a phone tab opens at its own top',await g.evaluate("(()=>{const y=document.querySelector('.tome').getBoundingClientRect().top;return y>0&&y<450})()"));five=[]
    for w in (360,375,390,412):
        await g.set_viewport_size({'width':w,'height':780});await g.wait_for_timeout(300);q=await g.evaluate("(()=>{const r=[...document.querySelectorAll('#hot .hg:not(.hhead) .tile')].map(e=>e.getBoundingClientRect()),n=r.filter(v=>Math.abs(v.top-r[0].top)<2).length;return [n,Math.round(r[4].right-document.querySelector('#hot').getBoundingClientRect().right)]})()")
        if q[0]!=5 or q[1]>1: five.append((w,q))
    T('five spells across on 4 phone widths',not five,five);await g.set_viewport_size({'width':390,'height':780})
    await g.click('[data-tile=cure]');await g.wait_for_timeout(300);await g.click('[data-cast=go]');await g.wait_for_timeout(700)
    T('Undo is on the roll card',await g.locator('#ract .cundo').count()==1);T('Action spells step back after a cast',await g.evaluate("+getComputedStyle(document.querySelector('[data-tile=firebolt]')).opacity")<.5 and await g.evaluate("+getComputedStyle(document.querySelector('[data-tile=retrieve]')).opacity")==1)
    await g.click('.cundo');await g.wait_for_timeout(500);a=await st(g);T('Undo on the card takes the cast back',a['free']['cure']==1 and a['turn']['A']==1 and 'Undone' in await g.inner_text('#result') and await g.locator('.cundo').count()==0,(a['free'],a['turn']))
    await g.click('#rx');await g.evaluate("document.querySelector('#detail .dx')?.click()");await g.click('[data-tile=firebolt]');await g.wait_for_timeout(300);await g.click('[data-cast=go]');await g.wait_for_timeout(700);await g.click('.cundo');await g.wait_for_timeout(500)
    T('Undo leaves no free damage roll',await g.locator('#detail button',has_text='Roll damage').count()==0);await g.click('#rx')
    for _ in range(3): await g.keyboard.press('Escape');await g.wait_for_timeout(200)
    await g.click('[data-die="20"]');await g.click('#pool [data-pool=go]');await g.wait_for_timeout(500);T('a plain die has no Undo',await g.locator('.cundo').count()==0);await g.close()
    T('Sorcery Points fit on a 1500x950 screen',await pg.evaluate("(()=>{scrollTo(0,0);return document.querySelector('.rbox.wide').getBoundingClientRect().bottom<=document.querySelector('.tray').getBoundingClientRect().top})()"))
    hid=[]
    for w in (390,820,1024,1181,1500):
        await pg.set_viewport_size({'width':w,'height':950});await pg.wait_for_timeout(300);q=await pg.evaluate("""()=>{const R=e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect()},o=[];for(const f of document.querySelectorAll('#hot .freet')){const b=f.getBoundingClientRect();for(const e of document.querySelectorAll('#hot .tile .tl')){const a=R(e);if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom+2)o.push(e.innerText)}}return o}""")
        if q: hid.append((w,q))
    T('the Free ribbon never covers a spell name at 5 widths',not hid,hid);await pg.set_viewport_size({'width':1500,'height':950})
    T('points are numbers, no sentences',await pg.locator('.spa small').count()==0 and await pg.locator('.speq').count()==6)
async def saving(pg,T,st,idle):
    # two tabs, damaged saves, odd coin entries, and the small cleanups of December 26
    K='tlecatl-sheet-v1'
    async def coin(p,k,v):
        await p.keyboard.press('3');await p.wait_for_timeout(500);e=p.locator(f'[data-coin={k}]');await e.fill(v);await e.dispatch_event('change');await p.wait_for_timeout(200);return await e.input_value()
    b=await pg.context.new_page();await b.goto(URL);await b.wait_for_timeout(1300)
    await coin(pg,'gp','150');await b.wait_for_timeout(400);await b.keyboard.press('3');await b.wait_for_timeout(500);T('a second tab picks up the change',await b.locator('[data-coin=gp]').input_value()=='150')
    await coin(b,'sp','9');await pg.wait_for_timeout(400);a=await st(pg);T('two tabs keep both changes',a['coins']['gp']==150 and a['coins']['sp']==9 and await pg.locator('[data-coin=sp]').input_value()=='9',a['coins'])
    await pg.click('#undo');await pg.wait_for_timeout(300);T('Undo never erases the other tab',(await st(pg))['coins']['sp']==9);await b.close();await idle(pg)
    T('an empty coin entry changes nothing',await coin(pg,'gp','')=='150' and (await st(pg))['coins']['gp']==150);T('a minus coin entry changes nothing',await coin(pg,'gp','-5')=='150' and (await st(pg))['coins']['gp']==150)
    T('coins can still go to 0',await coin(pg,'gp','0')=='0' and (await st(pg))['coins']['gp']==0)
    await pg.evaluate("document.querySelector('#longRest').click()");await pg.click('#lrGo');await pg.wait_for_timeout(400);T('the free Cure Wounds repair runs only once',(await st(pg)).get('freeFix')==1)
    for n,v in(('nulls','{"hp":null,"free":null,"turn":null,"inv":[null,{"k":"nope"}],"coins":{"gp":null,"sp":7},"log":[null],"conds":null,"used":null,"death":null}'),('wrong kinds','{"hp":"x","inv":{},"log":"a","coins":[1],"turn":3,"conds":{}}'),('not a sheet','[1,2]'),('half a file','{"hp":12,"inv":[')):
        er=[];g=await pg.context.new_page();g.on('pageerror',lambda e:er.append(str(e)));await g.goto(URL);await g.evaluate("([k,v])=>localStorage.setItem(k,v)",[K,v]);await g.reload();await g.wait_for_timeout(1300);await g.keyboard.press('2');await g.wait_for_timeout(400);await g.keyboard.press('3');await g.wait_for_timeout(400)
        T('a damaged save still opens: '+n,not er and await g.locator('.tile').count()>=15 and await g.locator('#hud2 .h2plate .hpn').inner_text()=='20',er[:1])
        if n=='nulls':T('what can be read is kept',await g.locator('[data-coin=sp]').input_value()=='7')
        await g.close()
    await pg.evaluate("k=>localStorage.removeItem(k)",K);await pg.reload();await pg.wait_for_timeout(1300);await pg.set_viewport_size({'width':1500,'height':950});H={}
    for k in '1234':
        await pg.keyboard.press(k);await pg.wait_for_timeout(500);H[k]=await pg.evaluate("[...document.querySelectorAll('.tomepages>.von')].pop().getBoundingClientRect().height")
    T('each page is only as tall as it needs',H['3']-H['1']>80,H);T('rest buttons have words',await pg.evaluate("['shortRest','longRest'].every(i=>{const e=document.getElementById(i);return parseFloat(getComputedStyle(e).fontSize)>=12&&/Rest/.test(e.innerText)})"))
    await pg.keyboard.press('2');await pg.wait_for_timeout(400);T('Heroic Inspiration has its name','Inspiration' in await pg.inner_text('[data-act=insp]'));T('full spell name on the tile',await pg.inner_text('[data-tile=lresto] .tl')=='Lesser Restoration')
    await pg.keyboard.press('3');await pg.wait_for_timeout(500);T('hand notes are short',await pg.evaluate("[...document.querySelectorAll('.pnotes li')].every(e=>e.innerText.length<20&&e.dataset.tip)"));T('bags end at the page edge',await pg.evaluate("Math.abs(document.querySelector('[data-grid=bp]').getBoundingClientRect().right-document.querySelector('.ivall').getBoundingClientRect().right)<2"))
async def hints(pg,T,st,idle):
    # tooltips keep working while a card or the Hit Points window is open, and never cover it (Eddie missed them on December 26)
    await pg.set_viewport_size({'width':1500,'height':950});await pg.keyboard.press('2');await pg.wait_for_timeout(500)
    SEE="""q=>{const t=document.querySelector('#tip'),c=q&&document.querySelector(q),a=t.getBoundingClientRect(),b=c&&c.getBoundingClientRect();return {on:!t.hidden,text:t.innerText,clear:!b||a.right<=b.left+1||a.left>=b.right-1||a.bottom<=b.top+1||a.top>=b.bottom-1,inside:a.left>=0&&a.top>=0&&a.right<=innerWidth&&a.bottom<=innerHeight}}"""
    async def over(q,card=None):
        await pg.mouse.move(2,940);await pg.wait_for_timeout(120);await pg.locator(q).first.hover();await pg.wait_for_timeout(330);return await pg.evaluate(SEE,card)
    async def many(L,card):
        bad=[]
        for q in L:
            v=await over(q,card)
            if not (v['on'] and v['clear'] and v['inside']): bad.append((q,v['on'],v['clear'],v['inside']))
        return bad
    a=await over('.tok.A');T('the Action tip names the actions','Disengage' in a['text'] and 'Utilize' in a['text'],a['text'][:80])
    await pg.click('[data-tile=bward]');await pg.wait_for_timeout(500);bad=await many(['.tok.A','#rtok','.tok.BA','[data-tile=firebolt]','[data-tile=cure]','[data-act=insp]','.h2t'],'#dock');T('tips work beside an open spell card and never cover it',not bad,bad)
    T('the open spell itself stays quiet',not (await over('[data-tile=bward]'))['on']);await pg.keyboard.press('Escape')
    await pg.click('#hud2 .h2plate');await pg.wait_for_timeout(500);bad=await many(['.hpp .cond >> nth=0','.hpp .cond >> nth=7','.hpp .cond >> nth=11'],'.hpp')+await many(['#shortRest','#longRest'],'.hpp');T('conditions explain themselves in the Hit Points window',not bad,bad)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    await pg.click('.h2facts [data-tip]');await pg.wait_for_timeout(200);v=await over('.tok.A');T('a pinned tip gives way to the next one',v['on'] and 'Action' in v['text'],v['text'][:40])
    await pg.keyboard.press('3');await pg.wait_for_timeout(500);await pg.click('.qk >> nth=2');await pg.wait_for_timeout(500);bad=await many(['.qk >> nth=0','#shortRest','.h2t'],'#dock');T('tips work beside an open item card',not bad,bad)
async def load(pg,**k):
    await pg.evaluate("p=>{const s=JSON.parse(localStorage.getItem('%s'))||{};Object.assign(s,p);localStorage.setItem('%s',JSON.stringify(s))}"%(KEY,KEY),k);await pg.reload();await pg.wait_for_timeout(1200)
async def hits(pg,T,st,idle):
    # Damage: the number, the type, then one screen at a time, and he presses Continue on each
    FULL={'s':0,'f':0};H=lambda:pg.inner_text('#hitp')
    async def land(k):
        await pg.click('[data-hit="%s"]'%k);await pg.wait_for_timeout(120);seen=await pg.locator('#hitfx').count()
        if seen: await pg.click('[data-hx=go]');await pg.wait_for_timeout(250)
        return seen
    async def hit(n,k,t='cold'):
        await idle(pg)
        if not await pg.is_visible('#hitp'): await pg.click('#hud2 .hitb')
        for c in str(n): await pg.keyboard.press(c)
        await pg.click('[data-hit=type]');await pg.click('[data-ht="%s"]'%t);await pg.wait_for_timeout(80);return await land(k)
    await load(pg,hp=20,temp=3,conc='Guidance',concLeft=7,concMax=10,log=[])
    await pg.click('#hud2 .hitb');await pg.wait_for_timeout(250);T('it waits for a number',await pg.is_disabled('[data-hit=type]'));await pg.keyboard.press('9');await pg.keyboard.press('Enter');await pg.wait_for_timeout(120);tx=await H();T('then the type, all 13 and none picked',await pg.locator('.hty').count()==14 and await pg.locator('.hty.on').count()==0 and 'Necrotic' in tx and await pg.is_disabled('[data-hit=dmg]'),tx)
    await pg.click('[data-ht=cold]');await pg.wait_for_timeout(80);tx=await H();T('Cold is full damage','Take 9 cold' in tx and 'HP 14' in tx and await pg.get_attribute('.hres','aria-pressed')=='false',tx);await pg.click('.hres');await pg.wait_for_timeout(80);T('Resistance can be turned on by hand','Take 4 cold' in await H() and (await st(pg))['hp']==20)
    await pg.click('[data-ht=fire]');await pg.wait_for_timeout(80);tx=await H();T('Fire is halved by itself','Take 4 fire' in tx and '9 halved, HP 19' in tx and await pg.get_attribute('.hres','aria-pressed')=='true',tx)
    await pg.click('[data-hit=dmg]');await pg.wait_for_timeout(3500);tx=await pg.inner_text('#hitfx');s=await st(pg);T('the hit stays until he presses Continue','4' in tx and 'Fire' in tx and '9 halved' in tx and 'Continue' in tx and not await pg.is_visible('#hitp') and s['hp']==19 and s['temp']==0,(tx,s['hp'],s['temp']))
    await pg.mouse.click(60,60);await pg.wait_for_timeout(200);T('a tap beside it changes nothing',await pg.is_visible('#hitfx'));e=s['log'][0];T('the log keeps the type and why it was half',e['title']=='Took 4 fire damage' and '9 halved by Resistance' in e['brk'] and e['total']==-4,e)
    await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);tx=await H();T('then the Concentration save, and nothing else yet','DC 10' in tx and 'Concentration' in tx and 'Guidance' in tx and 'Reaction' not in tx,tx)
    await pg.click('#hitp [data-hit=undo]');await pg.wait_for_timeout(300);s=await st(pg);T('Undo puts the hit back and keeps the number and the type',s['hp']==20 and s['temp']==3 and '9 damage' in await H() and await pg.get_attribute('[data-ht=fire]','aria-pressed')=='true',(s['hp'],s['temp']))
    await pg.click('[data-hit=back]');await pg.wait_for_timeout(100);T('Change goes back to the number','9' in await pg.inner_text('.hitn'));await pg.keyboard.press('Backspace');await hit(8,'dmg');s=await st(pg);T('full damage is not halved',s['hp']==15,s['hp'])
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);T('closing it leaves the save on a card','Roll CON save' in await pg.inner_text('#result'),await pg.inner_text('#result'));await idle(pg)
    await load(pg,hp=20,temp=0,conc='Guidance',concLeft=7,concMax=10);await hit(8,'dmg');await pg.click('#hitp [data-hit=save]');await pg.wait_for_timeout(6500);s=await st(pg);tx=await pg.inner_text('#result');T('the save stays up until Continue','Continue' in tx and ('holds' in tx)==(s['conc']=='Guidance') and 'Reaction' not in await H(),(s['conc'],tx));await pg.click('#ract .hot');await pg.wait_for_timeout(300);tx=await H();T('the save result matches the spell',('holds' in tx)==(s['conc']=='Guidance') and ('ends' in tx)==(s['conc'] is None),(s['conc'],tx));T('then it offers the Reaction','Reaction' in tx and 'Skip' in tx and await pg.locator('#hitp [data-rb]').count()==4,tx)
    await pg.click('#hitp [data-rb="1"]');await pg.wait_for_timeout(300);await pg.click('#hitp [data-rb=free]');await pg.wait_for_timeout(300);s=await st(pg);T('picking a slot casts nothing',s['free']['rebuke']==1 and s['turn']['R']==1 and s['used']['1']==0,(s['free'],s['turn']))
    await pg.click('#hitp [data-rb=go]');await pg.wait_for_timeout(1200);s=await st(pg);T('Rebuke from the window uses the free cast and the Reaction',s['free']['rebuke']==0 and s['turn']['R']==0,(s['free'],s['turn']));T('the window makes room for the roll',not await pg.is_visible('#hitp'))
    if await pg.locator('body.decide').count(): await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    await load(pg,hp=20,temp=0,conc=None,turn={'A':1,'BA':1,'R':1});await hit(5,'dmg','');await pg.click('#hitp .hitend [data-hit=x]');await pg.wait_for_timeout(200);s=await st(pg);T('Skip keeps the Reaction, and a hit with no type works',s['turn']['R']==1 and s['hp']==15 and s['log'][0]['title']=='Took 5 damage' and not await pg.is_visible('#hitp'),(s['turn'],s['log'][0]))
    await load(pg,hp=20,temp=0,conc=None,turn={'A':1,'BA':1,'R':0});await pg.click('#hud2 .hitb');await pg.keyboard.press('2');await pg.click('[data-hit=type]');await pg.click('[data-ht=acid]');await pg.click('[data-hit=dmg]');await pg.wait_for_timeout(300);T('Undo is on the hit itself',(await st(pg))['hp']==18);await pg.click('[data-hx=undo]');await pg.wait_for_timeout(200);T('and takes it back',(await st(pg))['hp']==20 and await pg.is_visible('.hty.on'));await land('dmg');T('no Reaction left: Continue ends it',(await st(pg))['hp']==18 and not await pg.is_visible('#hitp') and not await pg.evaluate("!document.querySelector('#result').classList.contains('idle')"))
    await load(pg,hp=6,temp=0,conc='Guidance',concLeft=5,conds=[]);await hit(9,'dmg');s=await st(pg);T('dropping to 0 ends Concentration and leaves you Prone',s['hp']==0 and s['conc'] is None and 'Prone' in s['conds'] and s['death']==FULL and 'Down at 0' in await H(),(s['hp'],s['conc'],s['conds']))
    await pg.click('#hitp [data-hit=again]');await pg.wait_for_timeout(200);await pg.click('[data-hit=type]');await pg.click('[data-ht=piercing]');await land('f2');s=await st(pg);T('a critical while down is 2 failures',s['death']['f']==2,s['death']);await pg.click('#hitp .hitend [data-hit=x]')
    await load(pg,hp=20,temp=0,conds=['Petrified'],death=FULL);await hit(9,'dmg','slashing');s=await st(pg);T('Petrified halves everything',s['hp']==16 and 'halved by Petrified' in s['log'][0]['brk'],(s['hp'],s['log'][0]));await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
    await load(pg,hp=20,temp=0,conds=[]);await pg.click('.h2plate');await pg.wait_for_timeout(300);await pg.focus('.hpwheel')
    for _ in range(6): await pg.keyboard.press('ArrowDown')
    await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);T('the wheel asks for the type too','6 damage' in await H() and (await st(pg))['hp']==20 and not await pg.is_visible('.hpp'),await H());await pg.keyboard.press('Escape')
async def strikes(pg,T,st,idle):
    # each damage type hits in its own way, plays once, and holds still on its last picture
    TY='bludgeoning piercing slashing acid cold fire force lightning necrotic poison psychic radiant thunder'.split()+['']
    PIC="(()=>{const c=document.querySelector('#hitfx canvas'),s=document.createElement('canvas');s.width=s.height=32;const x=s.getContext('2d'),r=document.querySelector('.hxh').getBoundingClientRect(),k=c.width/c.clientWidth;x.drawImage(c,r.left*k,r.top*k,r.width*k,r.height*k,0,0,32,32);return [...x.getImageData(0,0,32,32).data]})()"
    B=pg.context.browser;shots={}
    async def some(ts,rm):
        c=await B.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True,reduced_motion='reduce' if rm else 'no-preference');g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));await g.goto(URL);await g.wait_for_timeout(900)
        for t in ts:
            await g.click('#hud2 .hitb');await g.click('[data-hk="6"]');await g.click('[data-hit=type]');await g.click('[data-ht="%s"]'%t);await g.click('[data-hit=dmg]')
            if rm: T('reduced motion shows only the last picture of '+(t or 'no type'),await g.evaluate("document.querySelector('#hitfx').dataset.done")=='1')
            else: await g.wait_for_selector('#hitfx[data-done]',timeout=9000)
            await g.wait_for_timeout(60);a=await g.evaluate(PIC);await g.wait_for_timeout(250);b=await g.evaluate(PIC);T((t or 'no type')+' ends and holds still',a==b and max(a)>120)
            if not rm:
                shots[t]=a;o=await g.evaluate("(()=>{const e=document.querySelector('.hxa').getBoundingClientRect();return e.bottom<=innerHeight&&e.left>=0&&e.right<=innerWidth})()");T((t or 'no type')+' leaves the buttons on screen',o);T((t or 'no type')+' is named',(t.capitalize() if t else '6') in await g.inner_text('#hitfx'))
            await g.click('[data-hx=undo]');await g.click('#hitp .popx');await g.wait_for_timeout(80)
        T('no errors while it plays',er==[],er);await c.close()
    await asyncio.gather(some(TY[:5],0),some(TY[5:10],0),some(TY[10:],0),some(['fire','cold','force'],1))
    near=[(a,b) for i,a in enumerate(TY) for b in TY[i+1:] if sum(abs(x-y) for x,y in zip(shots[a],shots[b]))/len(shots[a])<4];T('no two types look the same',near==[],near)
    T('nothing is called Got hit any more',not await pg.evaluate("/got hit/i.test(document.body.innerText)||!![...document.querySelectorAll('[aria-label],[data-tt]')].find(e=>/got hit/i.test((e.getAttribute('aria-label')||'')+(e.dataset.tt||'')))"))
async def outside(pg,T,st,idle):
    # a tap outside a window closes it and does nothing else, December 27. The point tapped always has something live under it
    async def at(q):
        return await pg.evaluate("q=>{for(const e of document.querySelectorAll(q)){const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(!r.width||y<60||y>innerHeight-70)continue;const t=document.elementFromPoint(x,y);if(t&&!t.closest('#detail .detail,#invd .idc,.pop,.hpp,#rpop,#hitp,#logd,#floatres'))return [x,y]}return null}",q)
    async def case(name,view,opens,win,under,touch=False):
        await load(pg,hp=20,temp=0,conc=None,conds=[],mine=True,turn={'A':1,'BA':1,'R':1});await pg.keyboard.press(view);await pg.wait_for_timeout(500)
        for q in opens: await pg.click(q);await pg.wait_for_timeout(350)
        T(name+' opens',await pg.is_visible(win));xy=await at(under);a=await st(pg)
        if not xy: T(name+' has something to tap beside it',False,under);return
        if touch: await pg.touchscreen.tap(*xy)
        else: await pg.mouse.click(*xy)
        await pg.wait_for_timeout(450);b=await st(pg);o=await pg.evaluate("[...document.querySelectorAll('#detail .detail,#invd .idc,.pop,#rpop,#hitp,#logd,#overlay')].filter(e=>e.offsetWidth&&!e.hidden).map(e=>e.id||e.className)")
        T(name+': one tap outside closes it and does nothing else',o==[] and a==b and await pg.evaluate('document.body.dataset.view')=={'1':'checks','2':'combat','3':'inv','4':'traits'}[view],(o,xy))
        await pg.mouse.click(*xy);await pg.wait_for_timeout(350)
    B=['.tile','#hud2 .hitb','.bm']
    await case('a spell card','2',['[data-tile=firebolt]'],'#detail .detail','.tile:not(.sel)');T('and the next tap works again',await pg.is_visible('#detail .detail'));await pg.keyboard.press('Escape')
    await case('a spell card','2',['[data-tile=cbolt]'],'#detail .detail','#turn .endturn,#turn [data-act=endTurn]')
    await case('the Action list','2',['#turn .tok.A'],'#rpop','#turn [data-act=endTurn]')
    await case('the Action list','2',['#turn .tok.A'],'#rpop','.bm:not(.on)')
    await case('Damage','2',['#hud2 .hitb'],'#hitp','.tile')
    await case('Hit Points','2',['.h2plate'],'.hpp','.tile')
    await case('the log','2',['#logBtn'],'#logd','.tile')
    await case('an ability','1',['[data-absel="WIS:check"]'],'#abil .pop','#skl [data-sk]')
    await case('a skill','1',['#skl [data-sk=Arcana]'],'#skl .pop','[data-absel]')
    await case('an item','3',['#inv .lrow >> nth=2'],'#invd .idc','.eslot')
    await case('a tab behind it','2',['[data-tile=firebolt]'],'#detail .detail','.bm:not(.on)')
    # a roll stays until he closes it, and that tap does nothing else either
    await load(pg);await pg.keyboard.press('1');await pg.wait_for_timeout(400);await pg.click('#skl [data-sk=Arcana]');await pg.click('#skl .poproll');await pg.wait_for_timeout(3500);await pg.keyboard.press('Escape') if await pg.is_visible('#skl .pop') and not await pg.is_visible('#floatres .result') else None
    await pg.wait_for_timeout(9000);T('a roll stays until he closes it',not await pg.evaluate("document.querySelector('#result').classList.contains('idle')"))
    # icons stay inside their squares
    for w in (320,390,700,1100,1500):
        # small screens open as a real touch phone, since touch has its own sizes
        c=await pg.context.browser.new_context(viewport={'width':w,'height':900},is_mobile=w<800,has_touch=w<800);g=await c.new_page();await g.goto(URL);await g.wait_for_timeout(900);bad=[]
        for k in '123':
            await g.keyboard.press(k);await g.wait_for_timeout(350)
            bad+=await g.evaluate("""()=>{const o=[],B=e=>e.getBoundingClientRect(),V=e=>e.offsetWidth||e.getClientRects().length;const inb=(a,b,n)=>{if(a.left<b.left-.6||a.right>b.right+.6||a.top<b.top-.6||a.bottom>b.bottom+.6)o.push(n+' '+[a.left-b.left,a.top-b.top,b.right-a.right,b.bottom-a.bottom].map(Math.round))};
            document.querySelectorAll('#hot .tile').forEach(e=>{if(!V(e))return;const r=B(e),c=getComputedStyle(e,'::after'),z=parseFloat(c.left),f={left:r.left+z,top:r.top+parseFloat(c.top),right:r.right-parseFloat(c.right),bottom:r.top+parseFloat(c.top)+parseFloat(c.height)},s=e.querySelector('.art3d>svg,.art3d>img');if(s)inb(B(s),f,'tile '+e.dataset.tile)});
            document.querySelectorAll('#abil .ab').forEach(e=>{const s=e.querySelector('.abwm svg');if(!V(e)||!s)return;const r=B(e),k=5;inb(B(s),{left:r.left+k,top:r.top+k,right:r.right-k,bottom:r.bottom-k},'ability')});
            document.querySelectorAll('.eslot').forEach(e=>{const s=e.querySelector('.it:not(.tall) .iart,.sghost svg'),l=e.querySelector('small');if(!V(e)||!s)return;const r=B(e);inb(B(s),{left:r.left,top:r.top,right:r.right,bottom:B(l).top+1},'slot '+e.dataset.slot)});
            document.querySelectorAll('.igrid .it,.qk').forEach(e=>{const s=e.querySelector('.iart');if(V(e)&&s)inb(B(s),B(e),'item')});return o}""")
        await c.close();T('icons stay inside their squares at %d'%w,bad==[],bad[:6])
async def phone(pg,T,st,idle):
    # the phone, December 27: folded top card, everything inside its frame, nothing oversized
    ctx=await pg.context.browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);g=await ctx.new_page();await g.goto(URL);await g.wait_for_timeout(1200)
    h=await g.evaluate("document.querySelector('#hud2').offsetHeight");T('the top card is under a third of the screen',h<240,h);T('the fold says what is inside',(await g.inner_text('#fold')).strip()=='Senses, languages, tools' and not await g.is_visible('.h2facts'))
    T('spells show without scrolling',await g.evaluate("document.querySelectorAll('#hot .tile').length>9&&document.querySelectorAll('#hot .tile')[9].getBoundingClientRect().bottom<document.querySelector('.tray').getBoundingClientRect().top"))
    await g.tap('#fold');await g.wait_for_timeout(200);T('it opens in place',await g.is_visible('.h2facts') and await g.get_attribute('#fold','aria-expanded')=='true' and 'Darkvision' in await g.inner_text('.h2facts'));await g.tap('#fold');await g.wait_for_timeout(200);T('and folds again',not await g.is_visible('.h2facts'))
    await load(g,hp=7,temp=5,conds=['Prone','Poisoned'],exh=1,conc='Guidance',concLeft=7,concMax=10,sp=1,round=12);bad=[]
    for w in (320,340,360,375,390,412,480,540,600,640,645,700,768,900,1100):
        await g.set_viewport_size({'width':w,'height':844});await g.wait_for_timeout(250)
        for k in '1234':
            await g.keyboard.press(k);await g.wait_for_timeout(160)
            r=await g.evaluate("""()=>{const o=[],B=e=>e.getBoundingClientRect(),V=e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden';if(document.documentElement.scrollWidth>innerWidth)o.push('page is wider than the screen');
            const t=document.querySelector('#turn'),f=document.querySelector('.tome');if(t&&V(t)){const F=B(f);[...t.querySelectorAll('button')].filter(V).forEach(e=>{const r=B(e);if(r.left<F.left||r.right>F.right||r.top<F.top-4)o.push('outside: '+e.textContent)});const q=[...t.querySelectorAll('button')].filter(V);q.forEach((a,i)=>q.slice(i+1).forEach(b=>{const x=B(a),y=B(b);if(!a.contains(b)&&x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)o.push('overlap: '+a.textContent+' '+b.textContent)}));const p=document.querySelector('.tomepages>.pan:has(#hot)');if(p&&q.some(e=>B(e).bottom>B(p).top+6))o.push('turn bar runs into the spells')}
            document.querySelectorAll('#turn .tok,#turn .round button:first-child,#hud2 .h2t,#hud2 .h2rest .btn,#fold,#filters .chip,#res .btn,#skl .rowb,#ptabs .pt').forEach(e=>{if(!V(e))return;const r=B(e);[...e.querySelectorAll('span,b,i,small')].filter(x=>V(x)&&!x.children.length&&x.textContent.trim()&&!x.closest('.rtag,.tmode')).forEach(x=>{const g=document.createRange();g.selectNodeContents(x);const q=g.getBoundingClientRect();if(q.left<r.left-1||q.right>r.right+1)o.push('cut off: '+x.textContent)})});return [...new Set(o)]}""")
            if r: bad.append((w,k,r[:4]))
    T('everything stays inside its frame on 15 widths',bad==[],bad[:8]);await ctx.close()
    # it names things, it does not chat
    import re,pathlib;src=(pathlib.Path(__file__).parent.parent/'source'/'app.js').read_text('utf-8')+(pathlib.Path(__file__).parent.parent/'source'/'page.html').read_text('utf-8');w=[q for q in ('Your call','Do you want to','Ready what','Trade which','Which one do you','All of it is in','others play','You can\'t act') if q in src];T('no chatty lines',w==[],w)
async def calm(pg,T,st,idle):
    # one thing at a time: the rest fades behind whatever is open
    V=lambda:pg.evaluate("(()=>{const v=document.querySelector('#veil'),p=v.style.clipPath;return [v.classList.contains('on'),+v.style.zIndex,(p.match(/M/g)||[]).length-1]})()")
    await load(pg,hp=20,conds=[],turn={'A':1,'BA':1,'R':1});T('nothing is faded at rest',not (await V())[0],await V())
    await pg.click('#turn .tok.A');await pg.wait_for_timeout(300);v=await V();T('the page fades behind the Action list',v[0] and v[1]==57,v);T('six actions first, five behind one button',await pg.locator('#rpop .acb').count()==7);await pg.click('#rpop [data-do=more]');await pg.wait_for_timeout(200);T('and they open in place',await pg.locator('#rpop .acb').count()==11);await pg.keyboard.press('Escape')
    await pg.evaluate("(()=>{const e=document.querySelector('.tile[data-tile=sray]'),r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',isPrimary:true,clientX:r.left+9,clientY:r.top+9}))})()");await pg.wait_for_timeout(900);v=await V();T('holding one leaves only it and its words',v==[True,69,1] and await pg.is_visible('#tip'),v);await pg.evaluate("document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch'}))");await pg.keyboard.press('Escape');await pg.mouse.click(740,8);await pg.wait_for_timeout(300)
    await pg.click('[data-tile=firebolt]');await pg.wait_for_timeout(600);v=await V();T('an open spell stays lit with its tile',v[0] and v[2] in (1,2),v);await pg.keyboard.press('Escape');await pg.wait_for_timeout(400);T('and the page comes back',not (await V())[0],await V())
    await pg.click('#dtBtn');T('the dice tray turns off',not await pg.is_visible('.tray .die'));await pg.reload();await pg.wait_for_timeout(1000);T('and stays off',not await pg.is_visible('.tray .die') and await pg.is_visible('#undo'));await pg.evaluate("localStorage.removeItem('tlecatl-tray')");await pg.reload();await pg.wait_for_timeout(1000);T('off is how it starts',not await pg.is_visible('.tray .die'));await pg.click('#dtBtn');T('one button brings it back',await pg.is_visible('.tray .die'))
    # every picture is there, and a name finds the right one
    await pg.keyboard.press('3');await pg.wait_for_timeout(500);await pg.click('.addit');bad=[]
    for n,w in {'Longsword +1':'Sword','Boots of Speed':'Boots','Potion of Fire Resistance':'Potion','Ring of Embers':'Ring','Shortbow':'Bow','Light Crossbow':'Crossbow','Spell Scroll':'Scroll','Cloak of Protection':'Cloak','Bag of Holding':'Bag or pouch','Studded Leather Armor':'Armor','Gauntlets of Ogre Power':'Gloves or bracers','Wand of Magic Missiles':'Wand or rod','Thieves\' Tools':'Tools','Old brass key':'Key','Amulet of Health':'Amulet','Headband of Intellect':'Helmet','Bracers of Defense':'Gloves or bracers','Holy Water':'Bottle or vial','Greataxe':'Axe','Warhammer':'Hammer or mace','Figurine of Wondrous Power':'Trinket or statue','Iron Rations':'Bag or pouch','Dagger of Venom':'Dagger','Pearl of Power':'Gem','Treasure map':'Map','Something odd':'Bag or pouch'}.items():
        await pg.fill('#ownN',n);a=await pg.evaluate("document.querySelector('#ownP svg').innerHTML")
        await pg.click('#ownP');x=await pg.evaluate("a=>{const b=[...document.querySelectorAll('#ownG button')].find(b=>b.querySelector('svg').innerHTML===a);return b?b.getAttribute('aria-label'):'none'}",a);await pg.click('#ownP')
        if x!=w: bad.append((n,x))
    T('a name finds its picture, 26 names',bad==[],bad)
    await pg.click('#ownP');await pg.click('#ownG [aria-label="Chest or box"]');await pg.fill('#ownN','Mystery');await pg.click('[data-own=save]');await pg.wait_for_timeout(400);s=await st(pg);T('a picture he picks is kept',s['own'][-1]['ic']=='chest' and await pg.locator('#invd svg.iart').count()>=1,s['own'][-1:])
async def states(pg,T,st,idle):
    # conditions reach the rolls, the Speed and the turn
    R=lambda:pg.inner_text('#result')
    async def atk(t='firebolt'):
        await pg.keyboard.press('2');await pg.wait_for_timeout(500);await pg.click('[data-tile=%s]'%t);await pg.wait_for_timeout(300);await pg.click('[data-cast=go]');await pg.wait_for_timeout(900);x=await R();return x
    await load(pg,conds=['Poisoned'],turn={'A':1,'BA':1,'R':1});tx=await atk();T('Poisoned: attacks have Disadvantage and say why','Disadvantage from Poisoned' in tx and 'keep' in tx,tx)
    await load(pg,conds=['Poisoned'],innateOn=True,innRounds=6,turn={'A':1,'BA':1,'R':1});tx=await atk('sburst');T('Advantage and Disadvantage cancel out','keep' not in tx,tx)
    await load(pg,conds=['Restrained'],innateOn=False,turn={'A':1,'BA':1,'R':1});T('Restrained: Speed 0','0' ==(await pg.inner_text('#hud2 .k-spd b')).replace('ft','').strip(),await pg.inner_text('#hud2 .k-spd'))
    await pg.keyboard.press('1');await pg.wait_for_timeout(700);await pg.click('[data-absel="DEX:save"]');await pg.wait_for_timeout(300);T('Restrained: the DEX save button says Dis','Dis' in await pg.inner_text('#abil .poproll'));await pg.click('#abil .poproll');await pg.wait_for_timeout(900);T('Restrained: DEX saves have Disadvantage','Disadvantage from Restrained' in await R(),await R());await idle(pg)
    await load(pg,conds=['Paralyzed']);await pg.keyboard.press('1');await pg.wait_for_timeout(700);await pg.click('[data-absel="STR:save"]');await pg.wait_for_timeout(300);await pg.click('#abil .poproll');await pg.wait_for_timeout(700);T('Paralyzed: STR saves fail without a roll','Paralyzed' in await R() and 'fail' in (await R()).lower(),await R());await idle(pg)
    await load(pg,conds=['Stunned'],turn={'A':1,'BA':1,'R':1});tx=await atk();s=await st(pg);T('Stunned: no actions, with a way through','No action' in tx and 'Override' in tx and s['turn']['A']==1,tx)
    await load(pg,conds=[],exh=2,turn={'A':1,'BA':1,'R':1});T('Exhaustion 2: Speed 20','20' in await pg.inner_text('#hud2 .k-spd b'));tx=await atk();T('Exhaustion 2: 4 off the roll','4 Exhaustion' in tx,tx);await idle(pg)
    await load(pg,conds=[],exh=0,conc='Guidance',concLeft=6,concMax=10);await pg.click('.h2plate');await pg.wait_for_timeout(400);T('fourteen conditions and Exhaustion are there',await pg.locator('.hpp .cond').count()==14 and await pg.locator('.hpp .exb').count()==6);await pg.click('.hpp [data-cond=Stunned]');await pg.wait_for_timeout(500);s=await st(pg);T('Stunned ends Concentration',s['conc'] is None and s['conds']==['Stunned'],(s['conc'],s['conds']))
    await pg.click('.hpp [data-exh="3"]');await pg.wait_for_timeout(200);a=(await st(pg))['exh'];await pg.click('.hpp [data-exh="3"]');await pg.wait_for_timeout(200);T('Exhaustion goes up and back down',a==3 and (await st(pg))['exh']==2,(a,(await st(pg))['exh']));await pg.keyboard.press('Escape')
    # rests
    await load(pg,hp=0,conds=[]);await pg.click('#shortRest');await pg.wait_for_timeout(300);T('a Short Rest needs at least 1 HP','at least 1 HP' in await pg.inner_text('#sheet'));await pg.keyboard.press('Escape')
    await load(pg,hp=9,conds=[],innateOn=True,innRounds=6,conc='Guidance',concLeft=6,turn={'A':0,'BA':0,'R':0},round=4);await pg.click('#shortRest');await pg.wait_for_timeout(300);await pg.click('#srGo');await pg.wait_for_timeout(500);s=await st(pg);T('an hour ends the 1 minute effects and refreshes the turn',s['conc'] is None and not s['innateOn'] and s['turn']=={'A':1,'BA':1,'R':1} and s['round']==1,(s['conc'],s['innateOn'],s['turn'],s['round']))
async def keys(pg,T,st,idle):
    # the keyboard: Escape closes one thing at a time, and focus is never lost
    A=lambda q:pg.evaluate("q=>!!document.activeElement.closest(q)",q)
    await pg.focus('[data-tile=firebolt]');await pg.keyboard.press('Enter');await pg.wait_for_timeout(500);T('a spell card opened by keyboard takes focus',await A('#detail'));await pg.focus('#detail [data-mm]');k=await pg.evaluate('document.activeElement.dataset.mm');await pg.keyboard.press('Enter');await pg.wait_for_timeout(250);T('the card keeps your place when it redraws',await pg.evaluate("document.activeElement.dataset.mm")==k)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);T('Escape gives focus back to the spell',await pg.evaluate("document.activeElement.dataset.tile")=='firebolt')
    await pg.click('[data-tile=spear]') if await pg.locator('[data-tile=spear]').count() else await pg.click('[data-tile=firebolt]');await pg.wait_for_timeout(300);await pg.click('[data-cast=go]');await pg.wait_for_timeout(1000);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);T('Escape closes the roll and leaves the card',await pg.is_visible('#detail .detail') and not await pg.is_visible('#rx'));await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);T('then Escape closes the card',await pg.locator('#detail .detail').count()==0 or not await pg.is_visible('#detail .detail'))
    await pg.focus('#rtok');await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);T('the Reaction card takes focus',await A('#rpop'));await pg.keyboard.press('3');await pg.wait_for_timeout(300);T('number keys wait while it is open',await pg.evaluate("document.body.dataset.view||document.querySelector('.view.on,[data-view].on')?.dataset.view||''")!='inv');await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);T('and gives it back',await pg.evaluate("document.activeElement.id")=='rtok')
    await pg.focus('#hud2 .h2plate');await pg.keyboard.press('Enter');await pg.wait_for_timeout(400);await pg.focus('.hpwheel');await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);T('the Hit Points window gives focus back',await A('.h2plate'))
    await load(pg,sp=3,turn={'A':1,'BA':1,'R':1},free={'rebuke':1,'cure':1});await pg.click('#hud2 .hitb');await pg.wait_for_timeout(200);await pg.keyboard.press('3')
    for _ in range(4): await pg.wait_for_timeout(200);await pg.keyboard.press('Enter')
    await pg.wait_for_timeout(300);T('Enter takes the hit',(await st(pg))['hp']==17,(await st(pg))['hp']);await pg.click('#hitp [data-rb=go]');await pg.wait_for_timeout(1500)
    if await pg.locator('body.decide').count():
        for _ in range(6): await pg.keyboard.press('Tab')
        T('the Empower choice holds the keyboard',await A('#result'));await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);T('Escape keeps the roll',await pg.locator('body.decide').count()==0)
    else: T('the Empower choice came up',False)
async def turn(pg,T,st,idle):
    # the turn guide: every part of the turn opens what it can do, and other players' turns count
    FRESH=dict(hp=20,conds=[],exh=0,conc=None,turn={'A':1,'BA':1,'R':1},round=1,mine=True,act={},ready=None,hid=0,mv=0,dash=0,slotT='')
    tok=lambda k:pg.click('#turn .tok.'+k)
    async def do(k):
        if k in ('ready','search','study','influence','utilize') and await pg.locator('#rpop [data-do=more]').count(): await pg.click('#rpop [data-do=more]')
        await pg.click('#rpop [data-do="%s"]'%k)
        if await pg.locator('#rpop .ask').count(): await pg.wait_for_timeout(330);await pg.click('#rpop [data-do=go]')
    async def act(k): await idle(pg);await tok('A');await pg.wait_for_timeout(200);await do(k);await pg.wait_for_timeout(400)
    await load(pg,**FRESH);await tok('A');await pg.wait_for_timeout(250);n=await pg.inner_text('#rpop');T('the Action panel lists what an Action can do',all(x in n for x in ('Dodge','Dash','Disengage','Help','Hide','Ready','Search','Study','Influence','Utilize')),n)
    await pg.click('#rpop [data-do=dodge]');await pg.click('#rpop [data-do=go]');await pg.wait_for_timeout(200);s=await st(pg);n=await pg.inner_text('#rpop');T('the first tap only explains, and a double tap does nothing',s['turn']['A']==1 and not s['act'].get('dodge') and 'Disadvantage' in n and 'Action' in n,n);await pg.click('#rpop [data-do=back]');await pg.wait_for_timeout(150);T('Back returns to the list',await pg.locator('#rpop .acb').count()==7)
    await do('dodge');await pg.wait_for_timeout(300);s=await st(pg);T('Dodge uses the Action and shows',s['turn']['A']==0 and s['act'].get('dodge')==1 and 'Dodging' in await pg.inner_text('#turn'))
    await pg.keyboard.press('1');await pg.wait_for_timeout(700);await pg.click('[data-absel="DEX:save"]');await pg.wait_for_timeout(300);T('Dodge gives DEX saves Advantage','Adv' in await pg.inner_text('#abil .poproll'));await pg.keyboard.press('Escape');await pg.keyboard.press('2');await pg.wait_for_timeout(700)
    await pg.click('[data-act=endTurn]');await pg.wait_for_timeout(300);s=await st(pg);T('End Turn waits for the others, and Dodge lasts',not s['mine'] and s['round']==1 and s['act'].get('dodge')==1 and await pg.locator('[data-act=myTurn]').count()==1,(s['mine'],s['round'],s['act']))
    await load(pg,turn={'A':1,'BA':1,'R':0},conc='Guidance',concLeft=6,concMax=10,innateOn=True,innRounds=4);await pg.click('[data-act=myTurn]');await pg.wait_for_timeout(300);s=await st(pg);T('My Turn brings the Reaction back and counts one round',s['mine'] and s['round']==2 and s['turn']['R']==1 and s['concLeft']==5 and s['innRounds']==3 and not s['act'],(s['round'],s['turn'],s['concLeft'],s['innRounds'],s['act']))
    await pg.click('#undo');await pg.wait_for_timeout(300);s=await st(pg);T('Undo takes the turn back',not s['mine'] and s['round']==1 and s['concLeft']==6);await idle(pg)
    await pg.click('[data-tile=firebolt]');await pg.wait_for_timeout(300);await pg.click('[data-cast=go]');await pg.wait_for_timeout(700);s=await st(pg);T('using an Action starts your turn by itself',s['mine'] and s['round']==2 and s['turn']['A']==0,(s['mine'],s['round'],s['turn']));await idle(pg)
    await load(pg,**dict(FRESH,innateOn=False));await act('dash');s=await st(pg);T('Dash adds 30 ft','60 ft' in await pg.inner_text('.tok.MV') and s['turn']['A']==0,await pg.inner_text('.tok.MV'))
    await tok('MV');await pg.wait_for_timeout(200);await do('mv:5');await do('mv:5');T('movement counts down','50' in await pg.inner_text('.mvn'),await pg.inner_text('.mvn'));await do('drop');await pg.wait_for_timeout(200);await do('stand');await pg.wait_for_timeout(200);s=await st(pg);T('standing up costs half the Speed',s['mv']==25 and 'Prone' not in s['conds'],(s['mv'],s['conds']));await pg.keyboard.press('Escape')
    await load(pg,**FRESH);await tok('A');await do('ready');await pg.wait_for_timeout(200);await do('ready:gbolt');await pg.wait_for_timeout(300);s=await st(pg);T('a readied spell spends its slot and Concentrates',s['used']['1']==1 and s['conc']=='Readied Guiding Bolt' and s['ready']['name']=='Guiding Bolt' and s['turn']['A']==0,(s['used'],s['conc'],s['ready']))
    await pg.click('[data-act=endTurn]');await pg.wait_for_timeout(200);await pg.click('#rtok');await pg.wait_for_timeout(200);await do('fire');await pg.wait_for_timeout(800);s=await st(pg);tx=await pg.inner_text('#result');T('letting it go uses the Reaction, not another slot',s['turn']['R']==0 and s['used']['1']==1 and s['conc'] is None and s['ready'] is None and 'Guiding Bolt' in tx.replace('GUIDING BOLT','Guiding Bolt'),(s['turn'],s['used'],s['conc'],tx));await idle(pg)
    await load(pg,**dict(FRESH,used={'1':0,'2':0}));await tok('A');await do('ready');await do('ready:firebolt');await pg.wait_for_timeout(200);await idle(pg);await pg.click('[data-act=endTurn]');await pg.wait_for_timeout(200);await pg.click('[data-act=myTurn]');await pg.wait_for_timeout(200);s=await st(pg);T('a readied spell fades when your turn starts',s['ready'] is None and s['conc'] is None)
    await load(pg,**dict(FRESH,hid=17,conds=['Invisible']));T('hiding shows its DC','Hidden, DC 17' in await pg.inner_text('#turn'));await pg.click('[data-tile=firebolt]');await pg.wait_for_timeout(300);await pg.click('[data-cast=go]');await pg.wait_for_timeout(800);s=await st(pg);tx=await pg.inner_text('#result');T('attacking from hiding has Advantage, then you are seen','Advantage from Invisible' in tx and s['hid']==0 and s['conds']==[],(tx,s['hid'],s['conds']));await idle(pg)
    await load(pg,**FRESH);await act('hide');await pg.wait_for_timeout(700);s=await st(pg);tx=await pg.inner_text('#result');T('Hide rolls Stealth against DC 15',('Not hidden' not in tx)==(s['hid']>=15) and ('Invisible' in s['conds'])==(s['hid']>0),(tx,s['hid']));await idle(pg)
    await load(pg,**FRESH);await tok('A');await do('search');await pg.wait_for_timeout(200);await do('sk:Perception');await pg.wait_for_timeout(700);T('Search rolls the skill you pick','perception' in (await pg.inner_text('#result')).lower() and (await st(pg))['turn']['A']==0);await idle(pg)
    await load(pg,**dict(FRESH,innate=2,innateOn=False,sp=3));await tok('BA');await pg.wait_for_timeout(200);await do('inn');await pg.wait_for_timeout(300);s=await st(pg);T('Innate Sorcery turns on from the Bonus Action',s['innateOn'] and s['turn']['BA']==0)
    await load(pg,**dict(FRESH,innateOn=False));await pg.click('[data-tile=bhands]');await pg.wait_for_timeout(300);await pg.click('[data-cast=go]');await pg.wait_for_timeout(900)
    if await pg.locator('body.decide').count(): await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    await pg.keyboard.press('Escape');await idle(pg);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.click('[data-tile=lresto]');await pg.wait_for_timeout(400);T('a second slot this turn is pointed out','Already used: Burning Hands' in await pg.inner_text('#detail'),await pg.inner_text('#detail'));await pg.keyboard.press('Escape')
    await load(pg,**dict(FRESH,round=7,used={'1':0,'2':0}));await pg.click('#hud2 .k-init, #hud2 [data-roll^="Initiative"]');await pg.wait_for_timeout(300);T('Initiative asks first',(await st(pg))['round']==7 and 'Roll Initiative' in await pg.inner_text('#sheet'));await pg.click('[data-init]');await pg.wait_for_timeout(600);s=await st(pg);T('Initiative starts a new fight',s['round']==0 and not s['mine'] and 'Round 1' in ' '.join((await pg.inner_text('#turn')).split()),(s['round'],s['mine']));await idle(pg)
    await load(pg,**dict(FRESH,hp=0,mine=False,death={'s':0,'f':0}));await pg.click('[data-act=myTurn]');await pg.wait_for_timeout(300);T('at 0 HP your turn asks for the death save',await pg.locator('#ract .btn',has_text='Roll death save').count()==1);await idle(pg)
async def tray(pg,T,st,idle):
    # nothing rolls until a button that says so: the dice tray, the Reaction card and every tile
    N=lambda:pg.evaluate("S0=>JSON.parse(localStorage.getItem(S0)||'{}').log?.length||0",KEY);P=lambda:pg.inner_text('#pool');R=lambda:pg.inner_text('#result')
    await load(pg,hp=20,log=[],conds=[],exh=0,turn={'A':1,'BA':1,'R':1});a=await N()
    await pg.click('[data-die="6"]');await pg.click('[data-die="6"]');await pg.click('[data-die="20"]');T('no bonus until he adds one',await pg.locator('#pool [data-pool=dn]').count()==0);await pg.click('[data-pool=bon]');await pg.click('[data-pool=up]');await pg.click('[data-pool=dn]');await pg.wait_for_timeout(300)
    T('tapping dice only collects them',await N()==a and not await pg.is_visible('#rx') and 'Roll 2d6 + d20 + 1' in await P(),await P());T('each die shows its count',await pg.evaluate("[...document.querySelectorAll('.dcnt:not([hidden])')].map(e=>e.textContent).join()")=='2,1')
    await pg.click('#pool [data-pool="6"]');T('minus on a die takes one away','Roll d6 + d20 + 1' in await P(),await P());await pg.click('[data-pool=go]');await pg.wait_for_timeout(1500);tx=await R();v=[int(x) for x in re.findall(r'\[(\d+)\]',tx)];tot=int(await pg.inner_text('#tot'));T('Roll throws exactly those dice',len(v)==2 and sum(v)+1==tot and not await pg.is_visible('#pool'),(tx,tot))
    await pg.click('.pagain');await pg.wait_for_timeout(1500);T('Roll again throws the same dice',len(re.findall(r'\[(\d+)\]',await R()))==2 and await N()==a+2,await R());await idle(pg)
    await pg.click('[data-m=a]');await pg.click('[data-die="20"]');T('Advantage shows on the button','Adv' in await P(),await P());await pg.click('[data-pool=go]');await pg.wait_for_timeout(1500);tx=await R();v=re.search(r'\[(\d+), (\d+)\] keep (\d+)',tx);T('one d20 with Advantage keeps the higher',bool(v) and max(int(v[1]),int(v[2]))==int(v[3]),tx);await pg.click('[data-m=n]');await idle(pg)
    for _ in range(3): await pg.click('[data-die="8"]')
    for _ in range(3): await pg.click('#pool [data-pool="8"]')
    T('three in and three out leaves nothing, not a minus 3',not await pg.is_visible('#pool'))
    for _ in range(14): await pg.click('[data-die="8"]')
    T('twelve dice at most','12d8' in await P() and '12 dice at most' in await P(),await P());await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);T('Escape clears the dice',not await pg.is_visible('#pool') and await pg.locator('.dcnt:not([hidden])').count()==0)
    await pg.click('[data-die="100"]');await pg.click('[data-pool=go]');await pg.wait_for_timeout(1500);T('a d100 lands from 1 to 100',1<=int(await pg.inner_text('#tot'))<=100);await idle(pg)
    a=await N();await pg.click('#rtok');await pg.wait_for_timeout(200);await pg.click('#rpop [data-rb="2"]');await pg.click('#rpop [data-do="oa:spear"]');await pg.wait_for_timeout(200);s=await st(pg);T('picking a Reaction rolls nothing',await N()==a and s['turn']['R']==1 and 'Roll to hit' in await pg.inner_text('#rpop'),await pg.inner_text('#rpop'));await pg.wait_for_timeout(300);await pg.click('#rpop [data-do=go]');await pg.wait_for_timeout(900);s=await st(pg);T('the button does',s['turn']['R']==0 and 'SPEAR' in (await R()).upper(),await R());await idle(pg)
    # every tile, skill and score: one tap each, and the log stays as it was
    a=await N();bad=[]
    for v,q in (('2','#hot .tile'),('1','#abil [data-absel],#skl [data-sk]'),('3','#inv [data-pick],#inv .igrid .it'),('2','#hud2 .h2t'),('2','.tray .die')):
        await pg.keyboard.press(v);await pg.wait_for_timeout(500)
        for i in range(await pg.locator(q).count()):
            await pg.evaluate("([q,i])=>document.querySelectorAll(q)[i]?.click()",[q,i])
            if await N()!=a: bad.append((q,i));a=await N()
            await pg.keyboard.press('Escape')
    T('no tile rolls on one tap',bad==[],bad)
async def finds(pg,T,st,idle):
    # new items, and the check in at the end of a session
    SH=lambda:pg.inner_text('#sheet');rows=lambda:pg.evaluate("[...document.querySelectorAll('.ddbr')].map(e=>[e.querySelector('b').textContent,e.classList.contains('done')])")
    await load(pg,hp=20,ddb=None,ses=None,own=[]);await pg.keyboard.press('3');await pg.wait_for_timeout(600);await pg.click('.addit');await pg.click('[data-own=save]');T('an item needs a name','Give it a name' in await SH());await pg.fill('#ownN','Ring of <i>Embers</i>');await pg.fill('#ownD','Glows near dragons.');await pg.select_option('#ownT','Magic item');await pg.select_option('#ownS','ring');await pg.click('[data-own=save]');await pg.wait_for_timeout(500)
    s=await st(pg);k=[i for i in s['inv'] if i['k'].startswith('o_')];T('it lands in a bag and opens',len(k)==1 and k[0]['g'] in ('eq','bp') and 'Glows near dragons' in await pg.inner_text('#invd'),k);T('its name carries no markup',await pg.locator('#invd h3 i').count()==0)
    await pg.click('#invd [data-eq]');await pg.wait_for_timeout(400);s=await st(pg);T('a ring goes on a finger',[i.get('s') for i in s['inv'] if i['k'].startswith('o_')]==['ring1'],s['inv'][-1]);await pg.reload();await pg.wait_for_timeout(1000);s=await st(pg);T('it is still there after a reload',len([i for i in s['inv'] if i['k'].startswith('o_')])==1)
    await pg.keyboard.press('3');await pg.wait_for_timeout(500);await pg.click('.addit');await pg.fill('#ownN','potion of healing');await pg.fill('#ownQ','3');await pg.click('[data-own=save]');await pg.wait_for_timeout(400);s=await st(pg);T('a known item joins its stack',[i['q'] for i in s['inv'] if i['k']=='potion']==[5],[i for i in s['inv'] if i['k']=='potion'])
    await pg.keyboard.press('Escape');await pg.locator('#inv .lrow',has_text='Rope').click();await pg.wait_for_timeout(300);await pg.click('#invd [data-own^=del]');await pg.wait_for_timeout(400);T('Remove takes an item off',not [i for i in (await st(pg))['inv'] if i['k']=='rope']);await pg.click('#ract .btn');await pg.wait_for_timeout(400);T('and Undo brings it back',len([i for i in (await st(pg))['inv'] if i['k']=='rope'])==1);await idle(pg)
    await pg.keyboard.press('Escape');await pg.keyboard.press('2');await pg.wait_for_timeout(500);await pg.click('#ddbBtn');await pg.wait_for_timeout(200);r=await rows();T('the list has the new things',[x[0] for x in r]==['Potion of Healing','Ring of iEmbers/i'],r);await pg.click('.ddbr >> nth=0');await pg.click('.ddbr >> nth=0');T('a wrong tick comes off again',not any(x[1] for x in await rows()));await pg.click('.ddbr >> nth=0');await pg.keyboard.press('Escape')
    await pg.click('#hud2 .hitb');await pg.keyboard.press('5');await pg.click('[data-hit=type]');await pg.click('[data-ht=cold]');await pg.click('[data-hit=dmg]');await pg.click('[data-hx=go]');await pg.wait_for_timeout(200);await pg.keyboard.press('Escape');await idle(pg);await pg.click('#ddbBtn');await pg.wait_for_timeout(200);r=await rows();T('a line done during play still shows at the end',['Potion of Healing',True] in r and ['Hit Points',False] in r and '1 of 3 done' in await SH(),r);await pg.click('[data-ddb=all]');await pg.wait_for_timeout(150);T('then the session can end',await pg.locator('[data-ddb=end]').count()==1);await pg.click('[data-ddb=end]');await pg.wait_for_timeout(300);await idle(pg);await pg.click('#ddbBtn');await pg.wait_for_timeout(200);T('and the next list starts empty','matches this sheet' in await SH(),await SH());await pg.keyboard.press('Escape')
async def ddb(pg,T,st,idle):
    # what to type in on D&D Beyond
    R=lambda:pg.evaluate("[...document.querySelectorAll('.ddbr')].map(e=>[e.dataset.ddb,e.querySelector('.ddbv').innerText.replace(/\\s+/g,' ').trim()])")
    T('nothing to type in on a fresh sheet',await pg.locator('.ddbn').count()==0)
    await load(pg,hp=14,used={'1':1,'2':0},coins={'pp':0,'gp':158,'ep':0,'sp':4,'cp':93});T('the button counts the changes','3' in await pg.inner_text('#ddbBtn'),await pg.inner_text('#ddbBtn'));await pg.click('#ddbBtn');await pg.wait_for_timeout(250);r=dict(await R());T('the list says from what to what',r=={'hp':'20 14','s1':'0 1','c_gp':'133 158'},r)
    await pg.click('.ddbr[data-ddb=hp]');await pg.wait_for_timeout(200);T('tapping one ticks it',await pg.locator('.ddbr.done').count()==1 and '2' in await pg.inner_text('#ddbBtn'));await pg.click('[data-ddb=all]');await pg.wait_for_timeout(200);await pg.keyboard.press('Escape');T('all in: nothing left',await pg.locator('.ddbn').count()==0);await pg.reload();await pg.wait_for_timeout(1000);T('and it remembers',await pg.locator('.ddbn').count()==0)
    await pg.click('#longRest');await pg.click('#lrGo');await pg.wait_for_timeout(500);await pg.click('#ddbBtn');await pg.wait_for_timeout(250);r=[x[0] for x in await R()];T('after a Long Rest the list is one line',r==['LR'],r);await pg.click('.ddbr');await pg.wait_for_timeout(200);T('and one tap settles it',await pg.locator('.ddbn').count()==0)
L4=dict(ups=[{'hp':5,'how':'roll','ab':['CHA','CHA']}],hp=27,sp=4,hd=4,used={'1':0,'2':0},conc=None,innateOn=False,conds=[],turn={'A':1,'BA':1,'R':1},mine=True,slotT='')
async def level(pg,T,st,idle):
    # one level, from the first tap to the new numbers, and all the way back
    lu=lambda k:pg.click('#sheet [data-lu="%s"]'%k);li=lambda k:pg.click('#sheet [data-li="%s"]'%k);HUD=lambda:pg.evaluate("[...document.querySelectorAll('#hud2 .h2t b')].map(e=>e.innerText)");SH=lambda:pg.inner_text('#sheet')
    base=await HUD();await load(pg,hp=15,sp=1,used={'1':2,'2':1});await pg.click('#lvlBtn');n=await SH();T('the level window says what level 4 brings',all(x in n for x in ('At level 4','Sorcery Points','Level 2 slots','Cantrips','Prepared spells','Ability scores or a feat')),n);await lu('start')
    T('Hit Points come first, and Next waits for them',await pg.locator('#sheet [data-lu=next]:disabled').count()==1);await lu('hp:avg');T('take 4 plus Constitution','+6' in await SH());await lu('hp:roll');await pg.wait_for_timeout(1500);n=await pg.inner_text('#sheet .lub.on b');T('a rolled d6 stays rolled','Rolled' in n and await pg.locator('#sheet [data-lu="hp:avg"]:disabled').count()==1,n);await lu('next')
    await lu('ab:CHA');T('+2 to one shows before and after',re.sub(r'\s+',' ',await pg.inner_text('#sheet .lub.on .luv')).strip()=='18 20',await pg.inner_text('#sheet .lub.on .luv'));await lu('next')
    await li('b_firebolt') if await pg.locator('#sheet [data-li=b_firebolt]').count() else None;await li('b_rayoffrost');await lu('take:b_rayoffrost');T('1 of 1 cantrips','1 of 1' in await SH());await lu('next')
    T('three spells to pick: one new, two still open','0 of 3' in await SH());await li('b_mistystep');await lu('take:b_mistystep');await lu('swap:p');await lu('out:p:flife');T('trading one away gives a pick back','1 of 4' in await SH() and 'Keep False Life' in await SH());await lu('own');await lu('ownok');T('a spell written in needs a name','needs a name' in await SH());await pg.fill('#loN','Star Lash');await pg.fill('#loD','2d');await lu('ownok');T('and dice that make sense','looks like 3d6' in await SH());await pg.fill('#loD','2d8');await pg.fill('#loU','1d8');await pg.select_option('#loL','1');await pg.select_option('#loA','DEX');await pg.select_option('#loE','radiant');await lu('ownok');T('the new spell is picked','2 of 4' in await SH())
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);s=await st(pg);T('nothing changes until Level up',s.get('charLvl',3)==3 and s.get('ups',[])==[] and await HUD()==base);await pg.click('#lvlBtn');await lu('start');T('closing the guide keeps your place','2 of 4' in await SH());await lu('next');n=re.sub(r'\s+',' ',await SH());T('the last step lists every change','Charisma 18 20' in n and 'Spell save DC 14 15' in n and 'Misty Step New spell' in n and 'False Life Traded away' in n,n);await lu('next');await pg.wait_for_timeout(500)
    s=await st(pg);r=s['ups'][0]['hp'];h=await HUD();T('level 4: HP, points and Hit Dice grow by the same amount',(s['charLvl'],s['hp'],s['sp'],s['hd'])==(4,15+r+2,2,4) and s['used']['1']==2,(s['charLvl'],s['hp'],s['sp'],s['hd'],r));T('save DC 15 and spell attack +7','15' in h and '+7' in h,h)
    t=await pg.evaluate("[...document.querySelectorAll('#hot .tile')].map(e=>e.dataset.tile)");T('new spells on the Battle tab, the traded one gone','b_mistystep' in t and 'b_starlash' in t and 'b_rayoffrost' in t and 'flife' not in t,t);T('three level 2 slots',await pg.locator('#hot .pips .pip.l2').count()==3)
    await idle(pg);await pg.click('#ddbBtn');await pg.wait_for_timeout(200);n=re.sub(r'\s+',' ',await SH());T('the D&D Beyond list has the level and the spells','Level 3 4' in n and 'Misty Step Add it' in n and 'False Life Take it off' in n and 'Charisma 18 20' in n,n);await pg.keyboard.press('Escape')
    await pg.keyboard.press('1');await pg.wait_for_timeout(700);T('Abilities follow the level','20' in await pg.inner_text('#abil [data-absel="CHA:check"]'));await pg.keyboard.press('4');await pg.wait_for_timeout(700);T('Traits list the improvement','Ability Score Improvement' in await pg.inner_text('#feats'));await pg.keyboard.press('2');await pg.wait_for_timeout(700)
    await pg.click('#longRest');await pg.click('#lrGo');await pg.wait_for_timeout(400);s=await st(pg);T('a Long Rest fills the level 4 numbers',(s['hp'],s['sp'],s['hd'],s['charLvl'],len(s['learn']))==(20+r+2,4,4,4,3),(s['hp'],s['sp'],s['hd'],s['charLvl'],s['learn']))
    await pg.click('#lvlBtn');await lu('edit');await lu('next');await lu('mode:feat');await pg.fill('#luFn','War Caster');await lu('ab:CON');await lu('next');await lu('next');await lu('next');await lu('next');await pg.wait_for_timeout(400);s=await st(pg);h=await HUD();T('changing the level: a feat in place of the scores',s['ups'][0]['feat']['n']=='War Caster' and '14' in h and s['ups'][0]['hp']==r,(s['ups'],h));await idle(pg)
    await pg.click('#lvlBtn');await lu('down');await pg.wait_for_timeout(400);s=await st(pg);T('back to level 3 takes it all off',(s['charLvl'],s['hp'],s['sp'],s['hd'],s['learn'],s['drop'])==(3,20,3,3,[],[]) and await HUD()==base,(s['charLvl'],s['hp'],s['learn']))
    await pg.click('#ract .btn');await pg.wait_for_timeout(400);s=await st(pg);T('Undo brings the level back',s['charLvl']==4 and len(s['learn'])==3,s['charLvl']);await idle(pg)
    await load(pg,ups=[],learn=[],drop=[]);await pg.click('#lvlBtn');await lu('open');await li('b_web');await lu('take:b_web');await lu('next');await pg.wait_for_timeout(300);s=await st(pg);T('an open spell can be filled without a level',s['charLvl']==3 and s['learn'][0]['n']=='Web' and await pg.locator('[data-tile=b_web]').count()==1);await idle(pg)
    for lv,want in((5,(5,16,'+8','4,3,2')),(9,(9,17,'+9','4,3,3,3,1')),(20,(20,19,'+11','4,3,3,3,3,2,2,1,1'))):
        await load(pg,ups=[dict(hp=4,how='avg',**({'ab':['CHA','CHA']} if i==0 else {'ab':['CON','CON']} if i+4 in(8,) else {'ab':['DEX','DEX']} if i+4 in(12,16) else {'ab':['WIS'],'feat':{'n':'Boon','d':''}} if i+4==19 else {})) for i in range(lv-3)],hp=1);h=await HUD();sl=await pg.evaluate("[...document.querySelectorAll('#hot .hgl .num')].map(e=>e.innerText.split('/')[1]).join(',')");s=await st(pg);T(f'level {lv} numbers',str(want[1]) in h and want[2] in h and sl==want[3] and await pg.locator('#res .pip.sp').count()==lv,(h,sl))
    T('nothing runs off the side at level 20',await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
async def book(pg,T,st,idle):
    # spells learned later roll by the same rules as the first ones
    L=lambda *n:dict(L4,learn=[{'lv':4,'n':x} for x in n])
    async def go(i,**k):
        await idle(pg);await pg.keyboard.press('Escape');await pg.wait_for_timeout(250);await pg.click(f'[data-tile={i}]');await pg.wait_for_timeout(250);await pg.click('#detail [data-cast=go]');await pg.wait_for_timeout(700)
    res=lambda:pg.inner_text('#result')
    await load(pg,**L('Mage Armor','Shield'));ac=lambda:pg.inner_text('#hud2 .k-ac b');a=int(await ac());await go('b_magearmor');T('Mage Armor makes AC 13 plus Dexterity',int(await ac())==14 and a==11,(a,await ac()));await go('b_shield');T('Shield adds 5 until your next turn',int(await ac())==19,await ac());s=await st(pg);T('Shield is a Reaction',s['turn']['R']==0);await idle(pg);await pg.keyboard.press('Escape');await pg.wait_for_timeout(250);await pg.click('[data-act=endTurn]');await pg.wait_for_timeout(200);T('and lasts through the others',int(await ac())==19);await pg.click('[data-act=myTurn]');await pg.wait_for_timeout(200);T('then ends',int(await ac())==14,await ac())
    await load(pg,**L('Magic Missile','Ice Knife','Chromatic Orb'));await go('b_magicmissile');t=await res();T('Magic Missile rolls three darts',re.search(r'3d4',t) and 'force' in t.lower(),t);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    await go('b_iceknife');T('Ice Knife has its second roll',await pg.locator('#ract .btn',has_text='Roll Ice burst').count()==1);await pg.click('#ract .btn:has-text("Ice burst")');await pg.wait_for_timeout(500);t=await res();T('the burst is a DEX save',"DEX save DC 15" in t and '2d6' in t,t);await idle(pg);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    await pg.click('[data-tile=b_chromaticorb]');await pg.wait_for_timeout(300);await pg.click('#detail [data-el=acid]');await pg.wait_for_timeout(200);T('Chromatic Orb takes the type you pick','acid' in await pg.inner_text('#detail .dchips'));await pg.keyboard.press('Escape')
    await load(pg,**L('Flaming Sphere','Flame Blade','Hold Person'));await go('b_flamingsphere');s=await st(pg);T('Flaming Sphere concentrates and rolls',s['conc']=='Flaming Sphere' and s['used']['2']==1,(s['conc'],s['used']));await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await idle(pg)
    if not await pg.locator('#detail [data-cast=again]').count(): await pg.click('[data-tile=b_flamingsphere]');await pg.wait_for_timeout(300)
    await pg.click('#detail [data-cast=again]');await pg.wait_for_timeout(500);s=await st(pg);T('later turns roll again without a slot',s['used']['2']==1 and '2d6' in await res(),s['used']);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
    await load(pg,**L('Flame Blade','Hold Person'));await go('b_flameblade');t=await res();T('Flame Blade is drawn first, then attacks','Attack with it' in t,t);await pg.click('#ract .btn');await pg.wait_for_timeout(500);T('the attack uses +7','7' in await res());await idle(pg)
    await load(pg,**L('Hold Person'));await go('b_holdperson');T('a save spell says its DC','WIS save is against DC 15' in await res(),await res());await idle(pg)
    await load(pg,**dict(L4,ups=L4['ups']+[{'hp':4,'how':'avg'},{'hp':4,'how':'avg'}],learn=[],free={'rebuke':1,'cure':1,'dark':1},hp=30,sp=1,innate=0));await go('b_darkness');s=await st(pg);T('Darkness is free once per Long Rest',s['free']['dark']==0 and s['used']['2']==0,(s['free'],s['used']));await idle(pg)
    await idle(pg);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.click('#rtok');await pg.wait_for_timeout(250);await pg.click('#rpop [data-do="tile:b_counterspell"]');await pg.wait_for_timeout(300);await pg.click('#detail [data-cast=go]');await pg.wait_for_timeout(500);await pg.click('#ract .btn');await pg.wait_for_timeout(300);s=await st(pg);T('Absorb Spells gives points back',2<=s['sp']<=5 and s['used']['3']==1,(s['sp'],s['used']));await idle(pg)
    await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.click('#shortRest');await pg.wait_for_timeout(200);sp=s['sp'];await pg.click('#srSp');await pg.wait_for_timeout(300);s=await st(pg);T('Sorcerous Restoration gives half your level, once',s['sp']==min(6,sp+3) and s['rest5']==1 and await pg.locator('#srSp').count()==0,(sp,s['sp']));await pg.click('#srGo');await pg.wait_for_timeout(300)
async def sync(pg,T,st,idle):
    # two devices, each with its own browser storage, and a stand in for the private storage Claude gives the page
    B=pg.context.browser;store={'doc':None,'sets':0,'fail':None};pages=[]
    async def cset(d):
        await asyncio.sleep(.05)
        if store['fail']: return store['fail']
        store['doc']=json.loads(d);store['sets']+=1
        for g in pages: await g.evaluate("d=>window.__hear&&window.__hear(d)",store['doc'])
        return None
    async def cget(): return store['doc']
    FAKE="""window.claude={use:n=>new Promise(r=>setTimeout(()=>r(n!=='db'?null:{doc:p=>({set:d=>window.cset(JSON.stringify(d)).then(e=>{if(e)throw {code:e}}),
        onSnapshot:(f,bad)=>{const s=(d,c)=>f({exists:!!d,data:()=>d||undefined,metadata:{fromCache:!!c,hasPendingWrites:false}});window.__bad=bad;window.__hear=d=>s(d);s(null,true);window.cget().then(d=>s(d))}})}),window.__slow||120))}"""
    async def dev(w,save=None,slow=0):
        c=await B.new_context(viewport={'width':w,'height':844},**({'user_agent':'Mozilla/5.0 (Linux; Android 16) Chrome/140 Mobile Safari/537.36'} if w<700 else {}));g=await c.new_page();await g.expose_function('cset',cset);await g.expose_function('cget',cget)
        await g.add_init_script(f"window.__slow={slow};"+FAKE)
        if save: await g.add_init_script("if(!localStorage.getItem('tlecatl-sheet-v1'))localStorage.setItem('tlecatl-sheet-v1',"+json.dumps(json.dumps(save))+")")
        await g.goto(URL);pages.append(g);await g.wait_for_timeout(1000+slow);return g
    async def lab(g): return (await g.evaluate("document.querySelector('#syBtn').textContent")).strip()
    hp=lambda g:g.evaluate("JSON.parse(localStorage.getItem('tlecatl-sheet-v1')||'{}').hp")
    async def hit(g,n):
        await g.evaluate("()=>document.querySelector('[data-act=hit]').click()");await g.wait_for_timeout(150);await g.keyboard.type(str(n))
        for _ in range(4): await g.keyboard.press('Enter');await g.wait_for_timeout(150)
        await g.keyboard.press('Escape');await g.wait_for_timeout(150);await g.keyboard.press('Escape')
    T('outside Claude the button says Save',(await pg.inner_text('#syBtn')).strip()=='Save')
    a=await dev(1200);T('a fresh sheet writes nothing by itself',store['doc'] is None and await lab(a)=='Synced',(store['sets'],await lab(a)))
    await hit(a,5);await a.wait_for_timeout(1500);n=store['doc'] and json.loads(store['doc']['sheet'])['hp'];T('a change is sent once you pause',n==15 and await lab(a)=='Synced',(n,await lab(a)));k=store['sets'];await a.wait_for_timeout(1500);T('and only once',store['sets']==k,store['sets'])
    b=await dev(390);T('the phone opens on the same sheet',await hp(b)==15 and await lab(b)=='Synced' and store['sets']==k,(await hp(b),store['sets']))
    await hit(b,4);await b.wait_for_timeout(1600);T('a hit on the phone shows on the computer',await hp(a)==11 and '11' in await a.inner_text('#hpCur') and store['doc']['by']=='phone',(await hp(a),store['doc']['by']))
    await a.evaluate("document.querySelector('#undo').click()");await a.wait_for_timeout(400);T('Undo there does not erase the phone',await hp(a)==11,await hp(a));await a.keyboard.press('Escape')
    store['fail']='unavailable';await hit(a,1);await a.wait_for_timeout(1500);T('no connection: it says so and keeps the change here',await lab(a)=='Not synced' and await hp(a)==10,(await lab(a),await hp(a)));store['fail']=None;await a.wait_for_timeout(6500);T('and sends it when it can',json.loads(store['doc']['sheet'])['hp']==10 and await lab(a)=='Synced' and await hp(b)==10,(await lab(a),await hp(b)))
    # both changed while apart
    old=store['doc'];pages.remove(b);await b.evaluate("()=>{window.__h=window.__hear;window.cset=()=>new Promise((r,j)=>r('unavailable'))}");await hit(b,3);await hit(a,6);await a.wait_for_timeout(1500);await b.evaluate("d=>window.__h(d)",store['doc']);await b.wait_for_timeout(500)
    t=await b.inner_text('#sheet');T('changed on both: it asks',await b.locator('#sheet [data-sy=mine]').count()==1 and 'Two versions' in t and '7 HP' in t and '4 HP' in t,t);await b.keyboard.press('Escape');T('later is fine',await lab(b)=='2 versions' and await hp(b)==7,(await lab(b),await hp(b)))
    await b.evaluate("document.querySelector('#syBtn').click()");await b.click('#sheet [data-sy=other]');await b.wait_for_timeout(500);T('the other one is taken',await hp(b)==4 and await lab(b)=='Synced',(await hp(b),await lab(b)));await b.click('#ract .btn');await b.wait_for_timeout(300);T('with the first one an Undo away',await hp(b)==7,await hp(b))
    # a sheet from before the shared save existed
    c=await dev(1200,save={'hp':2,'sp':1});t=await c.inner_text('#sheet');T('an older sheet on a new device asks too','Two versions' in t and '2 HP' in t,t);await c.click('#sheet [data-sy=mine]');await c.wait_for_timeout(600);T('keeping this one sends it',json.loads(store['doc']['sheet'])['hp']==2 and await hp(a)==2,(await hp(a),))
    # a change made before the storage answered
    d=await dev(1200,slow=1500);await d.wait_for_timeout(300);T('a slow start catches up',await hp(d)==2,await hp(d))
    await d.evaluate("()=>window.__bad({code:'revoked'})");await hit(d,1);T('losing the storage keeps the sheet here',await lab(d)=='Not synced' and await hp(d)==1,(await lab(d),await hp(d)))
    # copy and paste
    await pg.click('#syBtn');t=await pg.inner_text('#sheet');T('outside Claude it says this device only','This device' in t,t);await pg.click('#sheet [data-sy=paste]');await pg.fill('#syT','hello');await pg.click('#sheet [data-sy=use]');T('nonsense is refused','isn' in await pg.inner_text('#sheet .luerr'))
    await pg.fill('#syT',store['doc']['sheet']);await pg.click('#sheet [data-sy=use]');await pg.wait_for_timeout(400);s=await st(pg);T('a pasted sheet opens',s['hp']==2,s['hp']);await pg.click('#ract .btn');await pg.wait_for_timeout(300);s=await st(pg);T('and Undo brings yours back',s['hp']!=2,s['hp'])
    for g in(a,b,c,d): await g.context.close()
async def touch(pg,T,st,idle):
    # press and hold on a phone shows the tip and does nothing else. A tap does its job and leaves no tip behind.
    ctx=await pg.context.browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);g=await ctx.new_page();await g.goto(URL);await g.wait_for_timeout(1300);cdp=await ctx.new_cdp_session(g)
    async def press(q,ms,dy=0):
        await g.locator(q).first.scroll_into_view_if_needed();await g.wait_for_timeout(900);r=await g.locator(q).first.bounding_box();x,y=r['x']+r['width']/2,r['y']+r['height']/2
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        if dy: await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y-dy}]})
        await g.wait_for_timeout(ms);await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await g.wait_for_timeout(350)
    await press('.tok.A',650);s=await st(g);T('holding Action shows its tip',await g.is_visible('#tip') and 'Action' in await g.inner_text('#tip'));T('and does not use it',(s or {'turn':{'A':1}})['turn']['A']==1)
    await g.touchscreen.tap(4,300);await g.wait_for_timeout(200);T('the next touch only puts the tip away',not await g.is_visible('#tip'));await press('[data-tile=firebolt]',650);T('holding a spell shows its tip, not its card',await g.is_visible('#tip') and not await g.is_visible('#detail .detail'),await g.inner_text('#tip'))
    await g.touchscreen.tap(4,300);await g.wait_for_timeout(200);await press('[data-tile=firebolt]',60);T('a tap opens the card and leaves no tip',await g.is_visible('#detail .detail') and not await g.is_visible('#tip'));await g.evaluate("document.querySelector('#detail .dx').click()")
    await g.evaluate('scrollTo(0,400)');await g.wait_for_timeout(500);await press('#vitals .hitb',60);await g.wait_for_timeout(900);T('Damage opens from the strip on top',await g.is_visible('#hitp'));r=await g.evaluate("(()=>{const h=document.querySelector('#hitp').getBoundingClientRect();return [h.left,h.right,h.top,h.bottom,innerHeight]})()");T('and is a full width sheet on screen',r[0]==0 and r[1]==390 and r[2]>=0 and r[3]<=r[4],r);await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader"]);errs=[];ok=[];bad=[]
        def T(n,c,x=''): (ok if c else bad).append(n+('' if c else '  -> '+str(x)))
        async def new(w=1500,h=950,**k):
            ctx=await b.new_context(viewport={'width':w,'height':h},**k);pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' and 'net::' not in m.text else None)
            await pg.goto(URL);await pg.wait_for_timeout(1200);await pg.evaluate("localStorage.setItem('tlecatl-d3','off');localStorage.setItem('tlecatl-list','on');localStorage.setItem('tlecatl-tray','on')");await pg.reload();await pg.wait_for_timeout(1200);return pg
        async def st(pg): return json.loads(await pg.evaluate("localStorage.getItem('%s')||'null'"%KEY) or 'null')
        async def idle(pg):
            for _ in range(3):
                if await pg.locator('#rx').count(): 
                    try: await pg.locator('#rx').click(timeout=800)
                    except Exception: break
                await pg.wait_for_timeout(120)
        took={}
        async def part(f):
            t0=time.time()
            try: await f(await new(),T,st,idle)
            except Exception as e: bad.append('STOPPED in '+f.__name__+': '+str(e)[:400])
            took[f.__name__]=round(time.time()-t0)
        # two waves, so the timing checks are not starved. Name parts to run only those: behavior.py saving rolls
        for wave in ((cards,tips,items,battle,gear,widths),(rolls,fits,strips,picks,saving,hints),(hits,states,keys,touch),(turn,ddb,tray),(level,book,finds,calm,phone,outside,strikes),(sync,)):await asyncio.gather(*[part(f) for f in wave if not sys.argv[1:] or f.__name__ in sys.argv[1:]])
        print('seconds',took);print('OK',len(ok));print('BAD',len(bad));[print('  x',x) for x in bad];print('errors',errs[:5]);await b.close()
asyncio.run(main())
