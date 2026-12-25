"""Opens every spell card in a short desktop window. No line may start with BAD."""
import asyncio
from page import URL, OUT
from playwright.async_api import async_playwright
OUT_=str(OUT)+'/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1440,'height':780})
        await pg.goto(URL);await pg.wait_for_timeout(1000);await pg.keyboard.press('2');await pg.wait_for_timeout(900)
        n=await pg.locator('#hot [data-tile]').count()
        for i in range(n):
            await pg.evaluate("i=>{const e=document.querySelectorAll('#hot [data-tile]')[i];e.scrollIntoView({block:'center',behavior:'instant'});e.click()}",i);await pg.wait_for_timeout(1100)
            r=await pg.evaluate("(()=>{const e=document.querySelector('#dock .detail'),c=e.getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect(),y=e.querySelector('.cbody');let w=[];if(y.scrollWidth>y.clientWidth)y.querySelectorAll('*').forEach(k=>{const q=k.getBoundingClientRect();if(q.right>y.getBoundingClientRect().right+1)w.push(k.tagName+'.'+(k.className.baseVal??k.className)+Math.round(q.right))});return [e.dataset.id,Math.round(c.top),Math.round(c.bottom),Math.round(t.top),y.scrollWidth,y.clientWidth,y.scrollHeight,y.clientHeight,w.slice(0,4)]})()")
            if r[1]<0 or r[2]>r[3]+1 or r[4]>r[5]+1: print('BAD',end=' ')
            print(r)
            if i in(5,): await pg.screenshot(path=OUT_+'s5.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
        await b.close()
asyncio.run(main())
