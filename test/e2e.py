# Browser checks against the local stand-in host (test/server.js on 8790)
import asyncio, json, sys
from playwright.async_api import async_playwright
B='http://localhost:8790'
FONTCSS=open('/home/claude/shoot/_fonts/fonts.css').read().replace('url(/_fonts/','url(http://localhost:8790/_fonts/')
async def main():
    out={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        async def visit(path, vp=(390,844), act=None):
            ctx=await b.new_context(viewport={'width':vp[0],'height':vp[1]},is_mobile=vp[0]<600,has_touch=vp[0]<600); pg=await ctx.new_page()
            errs=[]; bad=[]
            pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('response',lambda r: bad.append(f'{r.status} {r.url}') if r.status>=400 and 'fonts.g' not in r.url else None)
            await pg.route('https://fonts.googleapis.com/**',lambda r: r.fulfill(body=FONTCSS,content_type='text/css'))
            await pg.route('**/_fonts/*',lambda r: r.fulfill(path='/home/claude/shoot/_fonts/'+r.request.url.split('/')[-1]))
            await pg.goto(B+path); await pg.wait_for_function('window.__ready===true',timeout=60000); await pg.wait_for_timeout(2500)
            r={'lang':await pg.evaluate('document.documentElement.lang'),'url':pg.url,'cmp_open':await pg.evaluate("!document.getElementById('cmp').hidden"),
               'cmp_title':await pg.evaluate("document.getElementById('cmpt').textContent"),'headline':await pg.evaluate("document.getElementById('sh').textContent"),
               'events':await pg.evaluate("(window.dataLayer||[]).map(e=>e.event+(e.town?':'+e.town:'')+(e.screen?':'+e.screen:'')+(e.source?'/'+e.source:''))"),'errors':errs,'bad':bad}
            if act: r.update(await act(pg))
            await pg.screenshot(path='/tmp/e2e-'+path.strip('/').replace('/','_')+'.png'); await ctx.close(); return r
        async def toggle(pg):
            await pg.click('#dirs button[data-l="es"]'); await pg.wait_for_timeout(500)
            return {'after_toggle_url':pg.url,'after_toggle_lang':await pg.evaluate('document.documentElement.lang'),'events2':await pg.evaluate("(window.dataLayer||[]).filter(e=>e.event=='gr_language_select').map(e=>e.from+'>'+e.to)")}
        out['/']=await visit('/',act=toggle)
        out['/es/']=await visit('/es/')
        out['/reaches-la-linea']=await visit('/reaches-la-linea')
        out['/es/llega-a-la-linea']=await visit('/es/llega-a-la-linea')
        out['/your-town/madrid']=await visit('/your-town/madrid')
        out['/es/tu-pueblo/la-linea-de-la-concepcion']=await visit('/es/tu-pueblo/la-linea-de-la-concepcion')
        out['/your-town/madrid desktop']=await visit('/your-town/madrid',(1440,900))
        await b.close()
    json.dump(out,open('/tmp/e2e.json','w'),indent=1,ensure_ascii=False)
    for k,v in out.items(): print(k, {kk:vv for kk,vv in v.items() if kk not in ('events',)}, '\n   events:', v['events'][:8])
asyncio.run(main())
