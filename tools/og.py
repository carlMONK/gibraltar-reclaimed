# Redraws the 1200 x 630 preview image for every milestone (EN and ES) from the running site, and the
# milestone share text used by the build. Run after changing story copy or imagery.
#   python3 tools/og.py [source dir]      (needs: pip install playwright && playwright install chromium)
import asyncio, base64, json, re, sys, os, subprocess, time, functools
from playwright.async_api import async_playwright
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'source'))
OUT = os.path.join(SRC, 'share', 'og'); META = os.path.join(os.path.dirname(__file__), '..', 'src', 'api', '_lib', 'milestones.json')
IDS = [m for m in re.findall(r'^  \{ id: "([a-z0-9]+)"', open(os.path.join(SRC, 'app.js')).read(), re.M) if m not in ('reveal', 'sim')]
async def main():
    os.makedirs(OUT, exist_ok=True)
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '-d', SRC], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--ignore-gpu-blocklist', '--enable-webgl'])
            pg = await b.new_page(viewport={'width': 1200, 'height': 760}, device_scale_factor=1)
            await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_function('window.__ready===true', timeout=90000)
            await pg.evaluate("Promise.all(['400','500','600','700'].map(w=>document.fonts.load(w+' 40px \"IBM Plex Sans Condensed\"')))"); await pg.wait_for_timeout(1500)
            ms = {}
            for lang in ['en', 'es']:
                if lang == 'es': await pg.evaluate("()=>document.querySelector('#dirs button[data-l=es]').click()")
                for i in IDS:
                    await pg.evaluate(f"()=>{{const s=window.__STOPS.find(x=>x.id==='{i}'); scrollTo(0,(s.a+0.3)*innerHeight); window.__frame();}}")
                    await pg.wait_for_timeout(2200 if i == 'speed' else 1200)
                    d = await pg.evaluate(f"()=>{{window.__frame(); const s=window.__STOPS.find(x=>x.id==='{i}'); return window.__card(s,'o').toDataURL('image/jpeg',.88)}}")
                    open(os.path.join(OUT, f'{i}{"-es" if lang == "es" else ""}.jpg'), 'wb').write(base64.b64decode(d.split(',')[1]))
                    s = await pg.evaluate(f"()=>{{const s=window.__STOPS.find(x=>x.id==='{i}'); return [s.share||'', s.shareEs||'', s.slug||'', s.slugEs||'']}}")
                    ms[i] = {'id': i, 'slug': s[2], 'slugEs': s[3], 'desc': s[0], 'descEs': s[1]}
            json.dump(list(ms.values()), open(META, 'w'), ensure_ascii=False, indent=0)
            await b.close()
    finally: srv.terminate()
    print(len(IDS) * 2, 'images ->', OUT)
asyncio.run(main())
