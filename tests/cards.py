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
        import json
        LEARN='Mage Armor,Shield,Magic Missile,Chromatic Orb,Ice Knife,Flaming Sphere,Flame Blade,Mirror Image,Fireball,Haste,Counterspell'.split(',')
        SAVE=json.dumps({'ups':[{'hp':4,'how':'avg','ab':['CHA','CHA']}]+[{'hp':4,'how':'avg'}]*5,'learn':[{'lv':4,'n':x} for x in LEARN],'hp':30,'sp':9,'conc':'Flaming Sphere','concLeft':9,'concMax':10,'concLvl':2})
        async def grown(w,h,k,of):
            # level 9 with learned spells: nothing cut off, no level label on two lines, the page no wider than the screen
            c=await b.new_context(viewport={'width':w,'height':h},is_mobile=w<700,has_touch=w<700);pg=await c.new_page();await pg.add_init_script("localStorage.setItem('tlecatl-sheet-v1',"+json.dumps(SAVE)+")");await pg.goto(URL);await pg.wait_for_timeout(1000)
            for i in (await pg.evaluate("[...document.querySelectorAll('#hot [data-tile]')].map(e=>e.dataset.tile)"))[k::of]:
                await pg.evaluate("i=>{const e=document.querySelector('#hot [data-tile=\"'+i+'\"]');e.scrollIntoView({block:'center',behavior:'instant'});e.click()}",i);await pg.wait_for_timeout(700)
                r=await pg.evaluate("""()=>{const d=document.querySelector('#detail .detail'),c=d.getBoundingClientRect(),t=document.querySelector('.tray').getBoundingClientRect(),g=d.querySelector('[data-cast=go]').getBoundingClientRect(),o=[];
                    if(c.right>innerWidth+1||c.left<-1)o.push('card runs off the side');if(c.top<0)o.push('card runs off the top');if(document.documentElement.scrollWidth>innerWidth+1)o.push('page '+document.documentElement.scrollWidth+' wide');if(g.bottom>t.top+1&&innerWidth<700)o.push('Cast is '+Math.round(g.bottom-t.top)+' under the tray');
                    d.querySelectorAll('.slotc b').forEach(e=>{if(e.getBoundingClientRect().height>26)o.push('two lines: '+e.innerText)});d.querySelectorAll('button').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>c.right+1||r.left<c.left-1))o.push('off the card: '+e.innerText)});return o}""")
                print(('BAD ' if r else '')+f'{w} level 9 {i} {r}');await pg.keyboard.press('Escape');await pg.wait_for_timeout(120)
            await c.close()
        await asyncio.gather(*[grown(390,844,k,2) for k in range(2)],*[grown(1440,780,k,2) for k in range(2)])
        await b.close()
asyncio.run(main())
