# Rebuilds every municipal outline from IGN's own boundaries (CC BY 4.0), replacing the Eurostat GISCO
# outlines, whose licence does not allow commercial use.
#
# 1. Download "Líneas límite municipales" from https://centrodedescargas.cnig.es (Información geográfica
#    de referencia > Líneas límite municipales), and unzip it.
# 2. pip install pyshp shapely
# 3. python3 tools/ign-outlines.py <unzipped folder>     (or a GeoJSON file of municipalities)
#
# Writes source/data/geo/*.json (same format and grouping as now), rewrites LADDER in source/app.js,
# and switches the outline credit in app.js and index.html from GISCO to IGN.
# Areas and names are not touched: they already come from IGN (source/data/muni.json).
# Then run:  node tools/textver.js && npm run build && npm run qa:data && npm run qa:render-all
import sys, os, json, glob, math, re
from shapely.geometry import shape, MultiPolygon

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'source')
RATE = 0.0026932853413011073

def features(path):
    """Yield (INE code, shapely geometry) from CNIG shapefiles in a folder, or from a GeoJSON file."""
    if os.path.isdir(path):
        import shapefile                                     # pyshp
        shps = [p for p in glob.glob(os.path.join(path, '**', '*.shp'), recursive=True) if 'recintos_municipales' in os.path.basename(p).lower()]
        if not shps: sys.exit('no recintos_municipales*.shp found under ' + path)
        for p in shps:
            r = shapefile.Reader(p, encoding='latin-1')
            names = [f[0] for f in r.fields[1:]]
            for rec in r.iterShapeRecords():
                d = dict(zip(names, rec.record))
                nat = str(d.get('NATCODE') or d.get('natcode') or '')
                if len(nat) >= 5: yield nat[-5:], shape(rec.shape.__geo_interface__)
    else:
        for ft in json.load(open(path))['features']:
            p = ft.get('properties') or {}
            nat = str(p.get('NATCODE') or ft.get('id') or p.get('id') or '')
            if len(nat) >= 5 and ft.get('geometry'): yield nat[-5:], shape(ft['geometry'])

def ring(g):
    """Same treatment as the current outlines: largest part, km around its centroid, simplified to about 80 steps across."""
    if isinstance(g, MultiPolygon): g = max(g.geoms, key=lambda q: q.area)
    c = g.centroid; kx = 111.32 * math.cos(math.radians(c.y)); ky = 110.574
    span = max(g.bounds[2] - g.bounds[0], g.bounds[3] - g.bounds[1])
    gs = g.simplify(span / 80, preserve_topology=True)
    return [[round((x - c.x) * kx, 3), round((y - c.y) * ky, 3)] for x, y in list(gs.exterior.coords)[:-1]]

def main(path):
    muni = json.load(open(os.path.join(SRC, 'data', 'muni.json')))
    want = {r[3]: r for r in muni}
    got = {}
    for code, g in features(path):
        if code in want:                                   # condominiums and shared areas have no INE code: skipped
            if code not in got or g.area > got[code].area: got[code] = g
    missing = sorted(set(want) - set(got))
    print(f'{len(got)} of {len(want)} municipalities matched; {len(missing)} missing')
    if missing:
        print('missing (kept on their current outline):', ', '.join(f'{c} {want[c][0]}' for c in missing[:40]))
    # write, region by region, keeping any outline we could not replace
    geo = {}
    for f in glob.glob(os.path.join(SRC, 'data', 'geo', '*.json')): geo[os.path.basename(f)[:-5]] = json.load(open(f))
    for code, g in got.items(): geo.setdefault(want[code][4], {})[code] = ring(g)
    for n, d in geo.items(): json.dump(d, open(os.path.join(SRC, 'data', 'geo', n + '.json'), 'w'), separators=(',', ':'))
    # LADDER in app.js: same towns, new rings
    app = open(os.path.join(SRC, 'app.js')).read()
    m = re.search(r'^const LADDER = (\[.*\]);$', app, re.M)
    lad = json.loads(m.group(1))
    byname = {'La Línea': '11022'}
    for l in lad:
        code = byname.get(l[0]) or next((r[3] for r in muni if r[0] == l[0] or (l[0] == 'Sevilla' and r[3] == '41091') or (l[0] == 'San Sebastián' and r[3] == '20069')), None)
        if code and code in got: l[3] = geo[want[code][4]][code]
    app = app[:m.start(1)] + json.dumps(lad, ensure_ascii=False, separators=(',', ':')) + app[m.end(1):]
    # credits: outline source
    old_en = 'Municipal outlines: Eurostat GISCO LAU 2024, simplified. Administrative boundaries: © EuroGeographics.'
    new_en = 'Municipal outlines: IGN, Base de Datos de Límites Jurisdiccionales de España (BDLJE), CC BY 4.0 ign.es, simplified.'
    old_es = 'Contornos municipales: Eurostat GISCO LAU 2024, simplificados. Límites administrativos: © EuroGeographics.'
    new_es = 'Contornos municipales: IGN, Base de Datos de Límites Jurisdiccionales de España (BDLJE), CC BY 4.0 ign.es, simplificados.'
    if not missing:
        app = app.replace(old_en, new_en).replace(old_es, new_es)
        idx = os.path.join(SRC, 'index.html'); h = open(idx).read().replace(old_en, new_en); open(idx, 'w').write(h)
    else:
        print('credits left on GISCO because some outlines were not replaced')
    open(os.path.join(SRC, 'app.js'), 'w').write(app)
    print('done: source/data/geo and LADDER updated')

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__ or 'usage: python3 tools/ign-outlines.py <folder or geojson>')
    main(sys.argv[1])
