# Link-preview check, as the social crawlers see it (no JavaScript).
#   python3 qa/previews.py [base]   default base: the local stand-in host. After deploy: https://gibraltarreclaimed.com
# For each URL: fetches with WhatsApp / Facebook / X / LinkedIn user agents, reads the meta tags, fetches og:image,
# checks size and dimensions. Writes qa/previews-report.md.
import sys, re, io, html, urllib.request, json
from PIL import Image
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8790').rstrip('/')
SITE = 'https://gibraltarreclaimed.com'
UAS = {'WhatsApp': 'WhatsApp/2.24.1 A', 'Facebook': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)', 'X': 'Twitterbot/1.0', 'LinkedIn': 'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)'}
URLS = ['/', '/es/', '/the-numbers', '/es/los-datos', '/reaches-la-linea', '/es/llega-a-la-linea', '/bigger-than-madrid', '/m/l2126', '/es/m/l2126',
        '/your-town/madrid', '/es/tu-pueblo/madrid', '/your-town/la-linea-de-la-concepcion', '/es/tu-pueblo/mislata', '/your-town/sant-vicent-del-raspeig-san-vicente-del-raspeig', '/your-town/no-such-town']
def get(url, ua):
    req = urllib.request.Request(url.replace(SITE, BASE), headers={'User-Agent': ua})
    try:
        with urllib.request.urlopen(req, timeout=20) as r: return r.status, r.headers, r.read()
    except urllib.error.HTTPError as e: return e.code, e.headers, e.read()
def meta(doc):
    m = {}
    for k, v in re.findall(r'<meta (?:property|name)="([^"]+)" content="([^"]*)"', doc): m.setdefault(k, html.unescape(v))
    t = re.search(r'<title>([^<]*)</title>', doc); m['title'] = html.unescape(t.group(1)) if t else ''
    c = re.search(r'<link rel="canonical" href="([^"]+)"', doc); m['canonical'] = c.group(1) if c else ''
    m['hreflang'] = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', doc))
    return m
rows, fails = [], 0
img_cache = {}
for u in URLS:
    seen = set()
    for name, ua in UAS.items():
        st, hd, body = get(BASE + u, ua); doc = body.decode('utf8', 'replace'); m = meta(doc)
        seen.add(json.dumps([st, m.get('og:title'), m.get('og:image')]))
    st, hd, body = get(BASE + u, UAS['WhatsApp']); m = meta(body.decode('utf8', 'replace'))
    probs = []
    if len(seen) != 1: probs.append('different answer per crawler')
    expect404 = 'no-such' in u
    if (st == 404) != expect404: probs.append(f'status {st}')
    for k in ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']:
        if not m.get(k): probs.append('no ' + k)
    if m.get('og:image') and not m['og:image'].startswith('https://'): probs.append('image URL not absolute https')
    if not expect404 and m.get('og:url') != m.get('canonical'): probs.append('og:url ≠ canonical')
    if len(m.get('og:title', '')) > 90: probs.append('title long')
    if len(m.get('og:description', '')) > 200: probs.append('description long')
    info = ''
    if m.get('og:image'):
        iu = m['og:image']
        if iu not in img_cache:
            ist, ihd, ib = get(iu, UAS['WhatsApp'])
            try: w, h = Image.open(io.BytesIO(ib)).size
            except Exception: w = h = 0
            img_cache[iu] = (ist, ihd.get('Content-Type'), len(ib), w, h, ihd.get('Cache-Control'))
        ist, ct, n, w, h, cc = img_cache[iu]
        if ist != 200: probs.append(f'image {ist}')
        if (w, h) != (1200, 630): probs.append(f'image {w}×{h}')
        if n > 300_000: probs.append(f'image {n // 1024} KB (WhatsApp prefers under 300 KB)')
        info = f'{ct}, {w}×{h}, {n // 1024} KB'
    robots = m.get('robots', '')
    ok = not probs; fails += not ok
    rows.append((('PASS' if ok else 'FAIL'), u, st, m.get('og:title', ''), robots, ', '.join(sorted(m['hreflang'])) or '-', m.get('og:image', '').replace(SITE, ''), info, '; '.join(probs)))
for r in rows: print(f'{r[0]:5} {r[1]:58} {r[2]} {r[4]:28} {r[7]:30} {r[8]}')
print(f'\n{len(rows) - fails} passed, {fails} failed')
with open(__file__.rsplit('/', 1)[0] + '/previews-report.md', 'w') as f:
    f.write(f'# Link preview report\n\nBase: {BASE}. Each URL fetched as WhatsApp, Facebook, X and LinkedIn (no JavaScript, as their crawlers do). {len(rows) - fails} passed, {fails} failed.\n\n| Result | URL | Status | og:title | robots | hreflang | og:image | Image | Problems |\n|---|---|---|---|---|---|---|---|---|\n')
    for r in rows: f.write('| ' + ' | '.join(str(x).replace('|', '/') for x in r) + ' |\n')
sys.exit(1 if fails else 0)
