"""Draws the 1200x630 share image for every content page, EN and ES, from content/*.md.
Run from the repo root: python3 tools/og-pages.py   (needs playwright and Chrome)"""
import re, glob, base64, html, os
from playwright.sync_api import sync_playwright
F=sorted(glob.glob('src/api/_lib/fonts/*.woff2')); 
face=''.join(f"@font-face{{font-family:f{i};src:url(data:font/woff2;base64,{base64.b64encode(open(f,'rb').read()).decode()})}}" for i,f in enumerate(F))
bold=next((i for i,f in enumerate(F) if '700' in f or 'old' in f),0); reg=next((i for i,f in enumerate(F) if i!=bold),0)
rock=base64.b64encode(open(next(p for p in glob.glob('**/rock.jpg',recursive=True) if 'node_modules' not in p),'rb').read()).decode()
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME,args=['--no-sandbox']); g=b.new_page(viewport={'width':1200,'height':630})
    for l in ('en','es'):
        for blk in re.split(r'^=== ',open(f'content/{l}.md').read(),flags=re.M)[1:]:
            t=re.search(r'^title: (.*)',blk,re.M)[1]; s=re.search(r'^short: (.*)',blk,re.M)[1]
            g.set_content(f"""<style>{face}*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#0a2455;color:#fff;position:relative;overflow:hidden}}
            .m{{position:absolute;right:0;top:0;width:360px;height:630px;background:url(data:image/jpeg;base64,{rock}) 50% 62%/900px auto;border-left:6px solid #e8312a}}
            .c{{position:absolute;left:64px;top:60px;width:730px;height:510px;display:flex;flex-direction:column;justify-content:space-between}}
            .b{{font:26px f{bold};letter-spacing:3px}}h1{{font:68px/1.1 f{bold};text-wrap:balance}}p{{font:32px/1.35 f{reg};color:#cfd9f2;margin-top:24px}}</style>
            <div class=m></div><div class=c><div class=b>GIBRALTAR RECLAIMED</div><div><h1>{html.escape(t)}</h1><p>{html.escape(s)}</p></div></div>""")
            g.evaluate('document.fonts.ready'); g.screenshot(path=f'content/og/{blk[0]}-{l}.jpg',type='jpeg',quality=84)
    b.close()
