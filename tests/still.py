"""Nothing loops until something is chosen: a spell plays only while its card is open, a skill only while it is open."""
import asyncio, json
from page import URL, OUT
from playwright.async_api import async_playwright
KEY = 'tlecatl-sheet-v1'
LIVE = '.tile.sel,#detail,.rowb.on,.skinfo'
# every loop that is running, and whether it sits inside the thing that was chosen
JS = """(live)=>{const o={in:0,out:[]};document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations===Infinity).forEach(a=>{const t=a.effect.target;if(t.closest(live))o.in++;else o.out.push((a.animationName||'t')+' '+(t.className.baseVal??t.className))});
[...document.querySelectorAll('.sbcyc')].filter(e=>getComputedStyle(e).display!=='none'&&e.getClientRects().length&&!e.closest(live)).forEach(()=>o.out.push('color cycle'));o.out=[...new Set(o.out)].slice(0,8);return o}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=swiftshader"]); bad = []; errs = []
        async def run(name, w, h, state):
            pg = await (await b.new_context(viewport={'width': w, 'height': h})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            async def look(what, want):
                await pg.wait_for_timeout(900); r = await pg.evaluate(JS, LIVE)
                if r['out'] or (r['in'] > 0) != want: bad.append((name, what, r))
            await pg.goto(URL); await pg.wait_for_timeout(1000)
            if state:
                await pg.keyboard.press('3'); await pg.fill('[data-coin="ep"]', '1'); await pg.keyboard.press('Tab')
                await pg.evaluate("([k,s])=>localStorage.setItem(k,JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(k)),s)))", [KEY, state]); await pg.reload(); await pg.wait_for_timeout(1000)
            for v in '1234':
                await pg.keyboard.press(v); await pg.wait_for_timeout(700); await look('tab ' + v, False)
            await pg.keyboard.press('2'); await pg.wait_for_timeout(500)
            ids = await pg.evaluate("[...document.querySelectorAll('.tile[data-tile]')].map(e=>e.dataset.tile)")
            for i in ids[::4] + ['sburst']:
                await pg.evaluate("i=>document.querySelector('.tile[data-tile=\"'+i+'\"]').click()", i); await look('open ' + i, True)
                await pg.keyboard.press('Escape'); await look('closed ' + i, False)
            await pg.keyboard.press('1'); await pg.wait_for_timeout(500)
            for s in ('Arcana', 'Stealth'):
                await pg.evaluate("s=>document.querySelector('[data-sk=\"'+s+'\"]').click()", s); await look('open ' + s, True)
                await pg.keyboard.press('Escape'); await look('closed ' + s, False)
        await asyncio.gather(run('fresh', 1500, 950, None), run('phone', 390, 844, None),
                             run('hurt and concentrating', 1500, 950, dict(hp=2, conc='Detect Magic', concMax=100, concLeft=98, innateOn=True, innRounds=8, innate=1)))
        print('BAD', len(bad)); [print('  x', x) for x in bad]; print('errors', errs[:3]); await b.close()
asyncio.run(main())
