"""Lists animations still looping with reduced motion on. Every list must be empty."""
import asyncio
from page import URL, OUT
from playwright.async_api import async_playwright
OUT_=str(OUT)+'/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':1500,'height':950},reduced_motion='reduce');pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(1200)
        for v in '1234':
            await pg.keyboard.press(v);await pg.wait_for_timeout(700)
            print(v,await pg.evaluate("[...new Set(document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations===Infinity).map(a=>(a.animationName||'t')+' '+(a.effect.target.className.baseVal??a.effect.target.className)))].slice(0,12)"))
            if v in '12': await pg.screenshot(path=OUT_+f'rm{v}.png')
        print(er);await b.close()
asyncio.run(main())
