"""Screenshots of all four tabs at desktop (d), 1180 wide (m) and phone (p). Usage: python3 tests/shots.py TAG"""
import asyncio,sys
from page import URL, OUT
from playwright.async_api import async_playwright
OUT_=str(OUT)+'/'
tag=sys.argv[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=swiftshader"]);errs=[]
        for n,w,h,sc in (('d',1535,1250,1),('m',1180,1700,1),('p',390,3300,1.5)):
            ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=sc,is_mobile=n=='p',has_touch=n=='p');pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(1300)
            for k,v in (('1','abil'),('2','bat'),('3','inv'),('4','tra')):
                await pg.keyboard.press(k);await pg.wait_for_timeout(1300);await pg.screenshot(path=OUT_+'%s_%s_%s.png'%(tag,n,v))
        print(errs);await b.close()
asyncio.run(main())
