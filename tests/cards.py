"""Opens every spell card in a short desktop window. No line may start with BAD."""
import asyncio
from page import URL, OUT
from playwright.async_api import async_playwright
OUT_=str(OUT)+'/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        async def part(k,of):
         pg=await b.new_page(viewport={'width':1440,'height':780})
         await pg.goto(URL);await pg.wait_for_timeout(1000);await pg.keyboard.press('2');await pg.wait_for_timeout(900)
         n=await pg.locator('#hot [data-tile]').count()
         for i in range(k,n,of):
            await pg.evaluate("i=>{const e=document.querySelectorAll('#hot [data-tile]')[i];e.scrollIntoView({block:'center',behavior:'instant'});e.click()}",i);await pg.wait_for_timeout(1100)
            r=await pg.evaluate("(()=>{const e=document.querySelector('#dock .detail'),c=e.getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect(),y=e.querySelector('.cbody');let w=[];if(y.scrollWidth>y.clientWidth)y.querySelectorAll('*').forEach(k=>{const q=k.getBoundingClientRect();if(q.right>y.getBoundingClientRect().right+1)w.push(k.tagName+'.'+(k.className.baseVal??k.className)+Math.round(q.right))});return [e.dataset.id,Math.round(c.top),Math.round(c.bottom),Math.round(t.top),y.scrollWidth,y.clientWidth,y.scrollHeight,y.clientHeight,w.slice(0,4)]})()")
            print('BAD '*(r[1]<0 or r[2]>r[3]+1 or r[4]>r[5]+1)+str(r))
            if i in(5,): await pg.screenshot(path=OUT_+'s5.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(200)
        await asyncio.gather(*[part(k,3) for k in range(3)])  # a third of the cards each, side by side
        await b.close()
asyncio.run(main())
