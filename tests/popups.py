"""Opens ability and skill popups at seven window sizes. Each list must be empty: on screen, above the dice tray, button clickable."""
import asyncio
from page import URL, OUT
from playwright.async_api import async_playwright
OUT_=str(OUT)+'/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        async def size(w,h,k):
            c=await b.new_context(viewport={'width':w,'height':h},**k);pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.add_init_script("localStorage.setItem('tlecatl-list','on')");await pg.goto(URL);await pg.wait_for_timeout(1000);await pg.keyboard.press('1');await pg.wait_for_timeout(900);bad=[];n=0
            for sel in ('#abil [data-absel]','#skl [data-sk]'):
                for i in range(0,await pg.locator(sel).count(),3 ):
                    await pg.evaluate("([s,i])=>{const e=document.querySelectorAll(s)[i];e.scrollIntoView({block:i%2?'nearest':'start',behavior:'instant'});e.click()}",[sel,i])
                    for _ in range(16):
                        await pg.wait_for_timeout(300);r=await pg.evaluate("(()=>{const e=document.querySelector('#abil .pop,#skl .pop,.skinfo');if(!e)return null;const c=e.getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect(),B=e.querySelector('.btn').getBoundingClientRect(),x=document.elementFromPoint(B.left+B.width/2,B.top+B.height/2);const g=document.querySelector('#gmenu'),q=g&&getComputedStyle(g).position==='sticky'?g.getBoundingClientRect():null;return [Math.round(c.left),Math.round(c.top-(q&&q.top<=46?q.bottom:0)),Math.round(c.right),Math.round(c.bottom),Math.round(t.top),!!(x&&e.contains(x))]})()")
                        if r and r[0]>=0 and r[2]<=w and r[1]>=0 and r[3]<=r[4] and r[5]: break
                    n+=1
                    if not r or r[0]<0 or r[2]>w or r[3]>r[4] or r[1]<0 or not r[5]: bad.append((sel,i,r))
                    await pg.keyboard.press('Escape');await pg.wait_for_timeout(60)
            print(w,h,n,bad[:8])
            if w==390:
                await pg.keyboard.press('3');await pg.wait_for_timeout(900);await pg.locator('#inv .lrow',has_text='Calli').click();await pg.wait_for_timeout(700);await pg.screenshot(path=OUT_+'cs.png')
                await pg.keyboard.press('Escape');await pg.keyboard.press('2');await pg.wait_for_timeout(1500);await pg.evaluate("scrollTo({top:280,behavior:'instant'})");await pg.wait_for_timeout(500);await pg.screenshot(path=OUT_+'ct.png')
        # the sizes run side by side
        await asyncio.gather(*[size(*a) for a in ((1500,800,{}),(1280,720,{}),(1024,768,{}),(948,1100,{}),(900,1000,{}),(768,1024,{}),(390,844,dict(is_mobile=True,has_touch=True)))])
        print(errs);await b.close()
asyncio.run(main())
