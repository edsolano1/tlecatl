"""Opens cards at three sizes, takes popup shots, and prints any sideways scrolling or clipped labels. The card list can catch one mid slide; tests/cards.py is the strict check."""
import asyncio
from page import URL, OUT
from playwright.async_api import async_playwright
OUT_=str(OUT)+'/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader"]);errs=[]
        async def mk(w,h,**k):
            c=await b.new_context(viewport={'width':w,'height':h},**k);pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));await pg.add_init_script("localStorage.setItem('tlecatl-list','on')");await pg.goto(URL);await pg.wait_for_timeout(1200);return pg
        pg=await mk(1500,950)
        await pg.keyboard.press('1');await pg.wait_for_timeout(900);await pg.click('#abil .ab >> nth=0');await pg.wait_for_timeout(500);await pg.screenshot(path=OUT_+'pp1.png')
        await pg.keyboard.press('Escape');await pg.click('#skl [data-sk="Insight"]');await pg.wait_for_timeout(500);await pg.screenshot(path=OUT_+'pp2.png')
        await pg.keyboard.press('Escape');await pg.keyboard.press('2');await pg.wait_for_timeout(900)
        # every spell card and every item card fits
        bad=[];n=[0]
        async def size(w,h):
            pg=await mk(w,h);await pg.wait_for_timeout(300)
            for v,sel in (('2','#hot [data-tile]'),('3','#inv .lrow')):
                await pg.keyboard.press(v);await pg.wait_for_timeout(700);c=await pg.locator(sel).count()
                for i in range(c):
                    await pg.evaluate("([s,i])=>{const e=document.querySelectorAll(s)[i];e.scrollIntoView({block:'center',behavior:'instant'});e.click()}",[sel,i]);await pg.wait_for_timeout(120);await pg.evaluate("(async()=>{const q=()=>{const e=document.querySelector('#dock .idc')||document.querySelector('#dock .detail');return e?JSON.stringify(e.getBoundingClientRect()):''};let a='',same=0;for(let i=0;i<60&&same<4;i++){await new Promise(r=>setTimeout(r,40));const b=q();same=b&&b===a?same+1:0;a=b}})()")
                    r=await pg.evaluate("(()=>{const e=document.querySelector('#dock .idc')||document.querySelector('#dock .detail');if(!e)return null;const c=e.getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect(),y=e.querySelector('.ibody,.cbody'),v=document.querySelector('#vitals').getBoundingClientRect();return [Math.round(c.top),Math.round(c.bottom),Math.round(t.top),Math.round(c.right),innerWidth,y.scrollWidth>y.clientWidth+1,document.body.classList.contains('vit')?Math.round(v.bottom):0]})()");n[0]+=1
                    if not r or r[0]<0 or r[1]>r[2]+1 or r[3]>r[4] or r[5] : bad.append((w,v,i,r))
                    await pg.keyboard.press('Escape')
            await pg.context.close()
        # the three sizes run side by side
        await asyncio.gather(*[size(w,h) for w,h in ((1500,950),(1440,780),(1920,1080))])
        print('cards',n[0],'bad',bad[:12])
        await pg.set_viewport_size({'width':1500,'height':950});await pg.keyboard.press('2');await pg.wait_for_timeout(800);await pg.evaluate("scrollTo(0,0)");await pg.click('[data-tile="burning"], [data-tile="burn"] >> nth=0') if await pg.locator('[data-tile="burning"], [data-tile="burn"]').count() else await pg.click('#hot [data-tile] >> nth=10')
        await pg.wait_for_timeout(700);await pg.screenshot(path=OUT_+'pp3.png')
        ph=await mk(390,844,device_scale_factor=2,is_mobile=True,has_touch=True)
        for k,(v,sel) in enumerate((('1','#abil .ab >> nth=0'),('1','#skl [data-sk="Insight"]'),('2','#hot [data-tile="chaosbolt"], #hot [data-tile] >> nth=9'),('3','#inv .lrow >> nth=5'))):
            await ph.keyboard.press('Escape');await ph.keyboard.press(v);await ph.wait_for_timeout(900);await ph.locator(sel).first.scroll_into_view_if_needed();await ph.locator(sel).first.tap();await ph.wait_for_timeout(700);await ph.screenshot(path=OUT_+'ph%d.png'%k)
        await ph.keyboard.press('Escape');await ph.keyboard.press('2');await ph.wait_for_timeout(700);await ph.evaluate("scrollTo(0,900)");await ph.wait_for_timeout(600);await ph.screenshot(path=OUT_+'ph4.png')
        for w in (360,390,430,700,900,1024,1180,1280,1399,1500,1920):
            await pg.set_viewport_size({'width':w,'height':900})
            for v in '1234':
                await pg.keyboard.press(v);await pg.wait_for_timeout(350);o=await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
                if o>0: print('overflow',w,v,o)
                cl=await pg.evaluate("[...document.querySelectorAll('.h2t i,.gm .rbl,.tok,.ab2name,.spgl,.eslot small')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).map(e=>e.className+':'+e.textContent.trim()).slice(0,6)")
                if cl: print('clip',w,v,cl)
        print(errs[:4]);await b.close()
asyncio.run(main())
