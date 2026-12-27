document.documentElement.classList.add('booting');
// asset root ("../" on /es/) and image format, decided once
const ROOT = new URL((document.querySelector('meta[name="gr-root"]') || {}).content || './', location.href).href.replace(/[?#].*$/, '');
let EXT = 'jpg';
const webpOK = new Promise(r => { const i = new Image(); i.onload = () => r(i.width === 1); i.onerror = () => r(false); i.src = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='; }).then(ok => { if (ok) EXT = 'webp'; return ok; });
{
// ---------- analytics ----------
// story: each screen once per visit, plus 25/50/75/100% of the story and the end
const SEEN = new Set(); let seenMax = -1, seenOn = false;
function seen(st) {
  if (!seenOn || SEEN.has(st.id)) return; SEEN.add(st.id);
  const i = STOPS.indexOf(st), n = STOPS.length - 1, sec = SECS.slice().reverse().find(c => c.st.a <= st.a);
  logEvent('story_screen', { screen: st.id, index: i, section: sec ? sec.k : '' });
  for (const q of [25, 50, 75, 100]) if (i / n * 100 >= q && seenMax / n * 100 < q) logEvent('story_progress', { percent: q });
  if (i > seenMax) seenMax = i;
}
// One call, any provider: pushes to dataLayer (GTM / GA4), calls Plausible if present, and beacons to XR_TRACK if set.
// Event names and parameters are listed in ANALYTICS.md. No search text or personal data is sent.
function logEvent(name, params) {
  const p = Object.assign({ language: lang }, params || {});
  try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: 'gr_' + name }, p)); } catch (e) { }
  try { if (typeof window.plausible === 'function') window.plausible(name, { props: p }); } catch (e) { }
  try { if (window.XR_TRACK) navigator.sendBeacon(window.XR_TRACK, JSON.stringify({ name, ...p, t: Date.now() })); } catch (e) { }
}
const debounce = (fn, ms) => { let tm; return (...a) => { clearTimeout(tm); tm = setTimeout(() => fn(...a), ms); }; };
// share clicks: content is milestone, town or simulator
function trackShare(type, data) {
  const id = (data && data.id) || '', content = /^town-/.test(id) ? 'town' : id === 'sim' || (STOPS.find(x => x.id === id) || {}).sim ? 'simulator' : 'milestone';
  logEvent('share', { target: (data && data.via) || type, content, id, format: data && data.fmt });
}
// ---------- model ----------
const RATE = 0.0026932853413011073;          // ln(6.8/4.85622770688)/125
const AREA = y => 6.8 * Math.exp(RATE * (y - 2026));
const SCALE = y => Math.exp(RATE * (y - 2026) / 2);
const ANCHOR = [36.135, -5.35];               // lat, lon
const R = 6371.0088;
const D2R = Math.PI / 180;
// convex envelope of geoBoundaries 2021, LAEA metres around anchor, normalised to 6.8 km2
const HULL = [[-1315.28,1350.03],[-1295.25,1171.17],[-15.36,-2440.07],[43.29,-2533.12],[118.41,-2605.65],[295.61,-2674.0],[339.68,-2665.0],[445.07,-2588.59],[686.29,-1838.97],[698.13,-1784.25],[787.13,-1161.37],[813.79,-946.03],[1013.87,995.74],[942.04,1942.69],[-118.14,1820.36],[-622.37,1720.12],[-796.3,1666.67],[-1303.4,1481.37]].map(p => [p[0] / 1000, p[1] / 1000]);
const EDGES = HULL.map((a, i) => {
  const b = HULL[(i + 1) % HULL.length];
  let nx = b[1] - a[1], ny = -(b[0] - a[0]);
  const L = Math.hypot(nx, ny); nx /= L; ny /= L;
  return [nx, ny, nx * a[0] + ny * a[1]];
});
const BASE = 'https://gibraltarreclaimed.com/';
let lang = 'en';
const T = {
  en: {
    q: 'What if Gibraltar never stopped growing?', q_title: 'Gibraltar Reclaimed: what if it never stopped growing?', meta_d: 'Gibraltar’s reported land area is 40% larger than in 1901. See how it made more room for itself, and what might happen if its growth never stopped.',
    q_html: 'What if Gibraltar never stopped <em>growing?</em>',
    hook_p: 'Its reported land area has grown by <b>40%</b> since 1901.', cue: 'Scroll to begin', cue_t: 'Swipe up to begin', illus: 'Illustrative projection, not a geographical prediction', illus_short: 'Illustrative, not a geographical prediction', sim_drag: 'Drag to pick a year',
    card_t_yes: n => `Gibraltar is already bigger than ${n}, by area.`, card_t_not: n => `Gibraltar, bigger than ${n} by area. Eventually.`, card_a_yes: 'Areas from Spain’s national mapping agency (IGN). Real data, 2026.', card_a_not: 'Areas from Spain’s national mapping agency (IGN). Projected at Gibraltar’s average growth since 1901: 0.27% a year.', year: 'Year', existing: 'Existing', proposed: 'Hypothetical', lg_lab: 'Spanish municipalities smaller than Gibraltar, by area', u_more: 'more football pitches than today', more: 'More', sim_year: 'year', sim_muni: 'Spanish municipalities smaller', sim_slider: 'Projected year', sim_q: 'Search any Spanish municipality', sim_go: 'Show that year', sim_share: 'Share this projection', sim_next: 'Next', sim_none: 'No match', months: '5½ months',
    card_ao_yes: 'Areas: Spain’s IGN. Real data, 2026.', card_ao_not: 'Areas: Spain’s IGN. Projected at 0.27% a year.',
    sim_already: (n, a) => `Gibraltar is <b>already bigger</b> than ${n} (${a} km²).`, sim_will: (n, a, y) => `Gibraltar would be bigger than ${n} (${a} km²) in <b>${y}</b>. By area, not by reaching it.`,
    sim_st: (y, a, n) => n === '0' ? `If Gibraltar never stopped growing, by ${y} it would be ${a} km².` : `If Gibraltar never stopped growing, by ${y} it would be ${a} km², bigger than ${n} Spanish municipalities.`, sim_card: (a, n) => n === '0' ? `${a} km².` : `${a} km². Bigger than ${n} Spanish municipalities.`,
    cmp_btn: 'Compare Gibraltar', cmp_h: 'Compare Gibraltar', cmp_q: 'Any Spanish municipality', cmp_share: 'Share this result', cmp_go: 'Show me that year', cmp_close: 'Close',
    cmp_note: 'By area, using IGN figures. Matching a town in size is not the same as reaching it.',
    cmp_yes: (n, a) => `Gibraltar is <b>already bigger</b> than ${n}.<span>${n}: ${a} km². Gibraltar: 6.8 km².</span>`,
    cmp_not: (n, a, y) => `Not yet. ${n} is ${a} km².<span>At its historical rate, Gibraltar would be bigger by <b>${y}</b>.</span>`,
    cmp_sh_yes: n => `Gibraltar is already bigger than ${n}. By published area.`, cmp_sh_not: (n, y) => `Gibraltar isn’t bigger than ${n}. Yet. On a hypothetical projection, it would be by ${y}.`,
    cmp_c_yes: n => `Already bigger than ${n}.`, cmp_c_not: n => `Bigger than ${n}. Eventually.`,
    cmp_a_yes: (n, a) => `By area. ${n} ${a} km² (IGN). Gibraltar 6.8 km².`, cmp_a_not: (n, a) => `By area, IGN. ${n} ${a} km². Projected at 0.27% a year.`, cmp_big_yes: 'Yes', cmp_now: 'Gibraltar today',
    skip: 'Read the story as text', sec_hist: 'History', sec_today: 'Today', sec_future: 'Future', sec_sim: 'Simulator', sec_go: n => `Go to ${n}`,
    cmp_lbl: 'Search Spanish municipalities', cmp_list: 'Municipalities', cmp_try: 'Try', cmp_new: 'Compare another', cmp_loading: 'Loading 8,132 municipalities…',
    cmp_none: q => `No Spanish municipality matches “${q}”. Check the spelling, or try part of the name.`, cmp_n: n => n === 1 ? '1 match' : `${n} closest matches`,
    cmp_r_yes: 'Already smaller', cmp_r_in: y => `In ${y}`,
    cmp_yes_h: n => `Gibraltar is already bigger than ${n}.`, cmp_not_h: (n, y) => `Not yet. Gibraltar would pass ${n} in ${y}.`,
    cmp_yes_s: (n, a) => `By area: ${n} is ${a} km², Gibraltar 6.8 km².`, cmp_not_s: (n, a) => `${n} is ${a} km². The year assumes Gibraltar keeps growing 0.27% a year.`,
    dl: 'Save image', dl_hint: 'Press and hold the card to save it.', start_over: 'Start from 1901', eb_hyp: 'Hypothetical projection',
    hyp: 'Hypothetical', hyp_tag: 'Hypothetical projection', proj_area: a => `Projected area: ${a} km²`, src_h: 'Sources & methodology', big272: 'football pitches<small>of growth in reported area</small>', leg1901: '1901: 4.86 km²', leg2026: '2026: 6.8 km²', hyp_sub: '', ppp: 'Planning permission pending.', u_pitch: 'football pitches', u_since: 'football pitches since 1901', u_gib: 'Gibraltars', u_wales: 'Wales', u_europe: 'Europes', u1_gib: 'Gibraltar', u1_wales: 'Wales', u1_europe: 'Europe', pitches_since: n => `<b>${n}</b> football pitches since 1901`, pitch_word: 'pitches', nosize: 'size not confirmed', told_n: (n, w) => `<b>${n}</b> ${n === 1 ? 'person has' : 'people have'} ${w}`,
    reported26: 'Reported area, 2026', model: 'Model footprint', calib: 'Model footprint, set to 2026',
    tag_model: 'Hypothetical projection · satire', tag_real: 'Real data',
    bigger: n => `Bigger than ${n} by area`, pct: v => `+${v}% on 1901`, times: v => `${v}× its 1901 size`, million: 'million',
    send_moment: 'Send this', share_y: y => `Share ${y}`, share_this: 'Share', shares_preview: 'shares, preview count',
    lane: 'Main Atlantic to Mediterranean shipping route', lane_closed: 'Main Atlantic to Mediterranean shipping route: what if it closed?', lane_way: 'Main Atlantic to Mediterranean shipping route: in the way',
    gib: 'Gibraltar today', reached: 'reached',
    kick_real: 'Real', kick_model: 'Projection',
    copy_link: 'Copy link', copied: 'Link copied', copy_fail: 'Copy blocked here. Select the text above.',
    save_hint: 'Press and hold the card to save it for Instagram or Stories.',
    on_moment: n => `${n} on this moment (preview, this device)`,
    fmt_p: 'Post 4:5', fmt_s: 'Story 9:16', fmt_q: 'Square',
    end_h: 'Planning permission pending.',
    end_p: 'Gibraltar’s published area really did grow by about 40% between 1901 and 2026, partly by reclaiming land from the sea. Everything after 2026 is a joke with a calculator. Nobody is planning that part.',
    replay: 'Start again from 1901', share_all: 'Share the whole thing',
    town_h: 'Is Gibraltar bigger than your town?', town_label: 'Pick a place', town_share: 'Share this', town_go: 'Show me that year',
    town_note: 'Area only. Matching a town in size is not the same as reaching it.',
    moments_h: 'Pick a moment to send', sources_h: 'Sources and method',
    sum1: 'Read the whole timeline', sum2: 'How the projection works', sum3: 'Data and image credits', ck_text: 'Can we count your visit with Google Analytics? It sets cookies only if you accept.', ck_yes: 'Accept analytics', ck_no: 'Reject analytics', ck_more: 'How we use analytics', pv_h: 'Privacy and cookies', pv_p: 'This site sets no cookies of its own. It keeps one thing on your device: your cookie choice, saved in your browser’s local storage so we don’t ask again. It is never sent anywhere. Google Tag Manager loads on every visit. If you accept analytics, Google Analytics sets cookies (_ga and _ga_…, kept for up to two years) to count visits and to see which parts of the story are read, which towns are compared and what is shared. If you reject, or until you choose, no analytics cookies are set and no identifier is stored. Google Analytics still receives cookieless signals: that a page was viewed or a button used, the page address, your browser and device type, and your IP address, which Google uses to estimate your country and says it does not store. These signals can’t be linked from one visit to the next; Google may use them to estimate total visits. What you type in a search never leaves your device; only its length, and the town you pick, are counted. Change your choice at any time with the Cookies button at the top of the page.', pv_contact: 'Questions about privacy: ', ck_settings: 'Change cookie settings', ck_short: 'Cookies', ck_cur_g: 'You accepted analytics. You can change that here.', ck_cur_d: 'You rejected analytics. You can change that here.', a_lang: 'Language', a_wa: 'Send on WhatsApp', a_fb: 'Share on Facebook', a_x: 'Share on X', a_cp: 'Copy link', a_close: 'Close', a_fmt: 'Card format', a_sim: 'Growth simulator', a_intro: 'Introduction', a_dock: 'Timeline and sharing', a_secs: 'Sections', a_year: 'Year', htag: 'Hypothetical', cmp_fig_load: 'Loading outline…', imcred: 'Imagery: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">s2maps.eu</a> by EOX', card_bnd: 'Boundaries: © EuroGeographics', cr_land: 'Land area: 1901 Census of the British Empire; UN ST/TRI/SER.A/19 (1960); Statistics Office key indicators (2026).', cr_recl: 'Reclamation: Annual Report 2006 p.35; Statesman’s Year-Book 1913; Royal Engineers Journal 1946; Ministry for Heritage; Marine Strategy assessment; Gibraltar Development Plan; North Mole environmental statement; Hansard 30 March 2017; Government press releases April 2019, August 2026 and December 2026. Each history screen links its own sources.', cr_vb: 'Varyl Begg Estate: 652 homes, Gibraltar National Museum. No documented reclaimed area, so no pitch count.', cr_muni: 'Municipal areas: Instituto Geográfico Nacional (IGN), municipalities file revised 20 October 2025 (CC BY 4.0 ign.es), used for every Spanish comparison. La Línea: IGN gives 26.67 km², Andalusia’s statistics institute (IECA) gives 19.24 km². On the IECA figure, Gibraltar would pass it in 2413 instead of 2534. Municipal outlines: Eurostat GISCO LAU 2024, simplified. Administrative boundaries: © EuroGeographics.', cr_areas: 'Other areas: Vatican City, Vatican City State, about 0.44 km². Monaco, Government of Monaco, 2.08 km² (NDC 2025). UK 242,742.54 km² and Wales 20,736.74 km², ONS Standard Area Measurements 2024 (Open Government Licence v3.0; contains OS data © Crown copyright and database right 2024). Andalucía, IECA, 87,597 km². Spain, INE, 505,990 km². Continents, CIA World Factbook (2023), area rankings: Asia 44,568,500 km², Africa 30,065,000, North America 24,473,000, South America 17,819,000, Antarctica 14,200,000, Europe 9,948,000, Australia 7,741,220. Continent sizes depend on where the borders are drawn: Europe is given anywhere from 9.9 to 10.5 million km², which would put “Bigger than Europe” anywhere from 7296 to 7317.', cr_sat: 'Satellite: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">https://s2maps.eu</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Colour graded and reprojected.', cr_outline: 'Gibraltar outline: geoBoundaries 2021 (Runfola et al.), CC BY 4.0, simplified.', cr_photos: 'Photos: Royal Aircraft Establishment / IWM RAE-O 651; Walter Mittelholzer / ETH-Bibliothek Zürich, LBS_MH02-05-0035, public domain; Lt G. W. Dallison / IWM GM 121; Australian War Memorial P03985.007; M McBey, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>. Toned blue.',
    method_p: 'Area follows A(y) = 6.8 × exp[ln(6.8 / 4.856) × (y − 2026) / 125] km², about 0.27% a year, doubling every 257 years. The shape is a simplified outline of the 2021 geoBoundaries border, fixed at 36.135°N 5.35°W on an equal-area grid and scaled evenly. A town counts as reached when the outline first covers its centre point. Size comparisons use IGN municipal areas. An outline touching another coast does not mean the sea between would actually close. Dates are indicative.',
    proto_note: 'Everything after 2026 is a hypothetical projection, not a forecast.',
    town_already: n => `Gibraltar is <b>already bigger</b> than ${n}.`, town_year: (n, y) => `Gibraltar would match ${n} by area in <b>${y}</b>.`,
    town_share_already: n => `Gibraltar is already bigger than ${n}.`, town_share_year: (n, y) => `Gibraltar could be bigger than ${n} by ${y}.`,
    town_head_already: n => `Already bigger than ${n}`, town_head_year: (n, y) => `${y}: bigger than ${n}`,
    strip_model: 'HYPOTHETICAL PROJECTION', strip_real: 'REAL DATA',
    card_area: a => `Projected area: ${a} km²`, card_l0: 'Spanish municipalities smaller than Gibraltar. Including Mislata.', card_l0a: 'Published areas. Mislata 2.03 km² (IGN, 2025). Gibraltar 6.8 km².', card_real_area: '4.86 km² in 1901. 6.8 km² in 2026.', card_real_line: 'Reported land area: up 40% since 1901.',
    stamp1: 'PLANNING', stamp2: 'PERMISSION PENDING', imagery: 'Imagery: EOX Sentinel-2 cloudless, CC BY 4.0', projection: ' (projection)', loading: 'Loading satellite imagery'
  },
  es: {
    q: '¿Y si Gibraltar no dejara de crecer?', q_title: 'Gibraltar Reclaimed: ¿y si no dejara de crecer?', meta_d: 'La superficie publicada de Gibraltar es un 40 % mayor que en 1901. Descubre cómo le ganó espacio al mar y qué podría pasar si nunca dejara de crecer.',
    q_html: '¿Y si Gibraltar no dejara de <em>crecer?</em>',
    hook_p: 'Su superficie publicada ha crecido un <b>40 %</b> desde 1901.', cue: 'Desliza para empezar', cue_t: 'Desliza hacia arriba para empezar', illus: 'Proyección ilustrativa, no una predicción geográfica', illus_short: 'Ilustrativa, no una predicción geográfica', sim_drag: 'Arrastra para elegir un año',
    card_t_yes: n => `Gibraltar ya es más grande que ${n} en superficie.`, card_t_not: n => `Gibraltar, más grande que ${n} en superficie. Algún día.`, card_a_yes: 'Superficies del Instituto Geográfico Nacional (IGN). Dato real, 2026.', card_a_not: 'Superficies del Instituto Geográfico Nacional (IGN). Proyección al crecimiento medio de Gibraltar desde 1901: 0,27 % al año.', year: 'Año', existing: 'Estado actual', proposed: 'Hipotético', lg_lab: 'municipios españoles más pequeños que Gibraltar, en superficie', u_more: 'campos de fútbol más que hoy', more: 'Más', sim_year: 'año', sim_muni: 'municipios españoles más pequeños', sim_slider: 'Año proyectado', sim_q: 'Busca cualquier municipio español', sim_go: 'Ver ese año', sim_share: 'Compartir esta proyección', sim_next: 'Siguiente', sim_none: 'Sin resultados', months: '5½ meses',
    card_ao_yes: 'Superficies: IGN. Dato real, 2026.', card_ao_not: 'Superficies: IGN. Proyección al 0,27 % anual.',
    sim_already: (n, a) => `Gibraltar <b>ya es más grande</b> que ${n} (${a} km²).`, sim_will: (n, a, y) => `Gibraltar sería más grande que ${n} (${a} km²) en <b>${y}</b>. En superficie, no porque llegue hasta allí.`,
    sim_st: (y, a, n) => n === '0' ? `Si Gibraltar no dejara de crecer, en ${y} mediría ${a} km².` : `Si Gibraltar no dejara de crecer, en ${y} mediría ${a} km² y sería más grande que ${n} municipios españoles.`, sim_card: (a, n) => n === '0' ? `${a} km².` : `${a} km². Más grande que ${n} municipios españoles.`,
    cmp_btn: 'Compara Gibraltar', cmp_h: 'Compara Gibraltar', cmp_q: 'Cualquier municipio español', cmp_share: 'Compartir el resultado', cmp_go: 'Ver ese año', cmp_close: 'Cerrar',
    cmp_note: 'Solo superficie, con datos del IGN. Igualar el tamaño de un municipio no es llegar a él.',
    cmp_yes: (n, a) => `Gibraltar <b>ya es más grande</b> que ${n}.<span>${n}: ${a} km². Gibraltar: 6,8 km².</span>`,
    cmp_not: (n, a, y) => `Todavía no. ${n} mide ${a} km².<span>A su ritmo histórico, Gibraltar lo superaría en <b>${y}</b>.</span>`,
    cmp_sh_yes: n => `Gibraltar ya es más grande que ${n}. En superficie publicada.`, cmp_sh_not: (n, y) => `Gibraltar todavía no es más grande que ${n}. En teoría, a su ritmo histórico, lo sería en ${y}.`,
    cmp_c_yes: n => `Ya es más grande que ${n}.`, cmp_c_not: n => `Más grande que ${n}. Algún día.`,
    cmp_a_yes: (n, a) => `En superficie. ${n}, ${a} km² (IGN). Gibraltar, 6,8 km².`, cmp_a_not: (n, a) => `En superficie, IGN. ${n} ${a} km². Proyección al 0,27 % anual.`, cmp_big_yes: 'Sí', cmp_now: 'Gibraltar hoy',
    skip: 'Leer la historia como texto', sec_hist: 'Historia', sec_today: 'Hoy', sec_future: 'Futuro', sec_sim: 'Simulador', sec_go: n => `Ir a ${n}`,
    cmp_lbl: 'Buscar municipios españoles', cmp_list: 'Municipios', cmp_try: 'Prueba', cmp_new: 'Comparar otro', cmp_loading: 'Cargando 8.132 municipios…',
    cmp_none: q => `Ningún municipio español coincide con «${q}». Revisa cómo se escribe o prueba con parte del nombre.`, cmp_n: n => n === 1 ? '1 resultado' : `${n} resultados más cercanos`,
    cmp_r_yes: 'Ya más pequeño', cmp_r_in: y => `En ${y}`,
    cmp_yes_h: n => `Gibraltar ya es más grande que ${n}.`, cmp_not_h: (n, y) => `Todavía no. Gibraltar superaría a ${n} en ${y}.`,
    cmp_yes_s: (n, a) => `En superficie: ${n} mide ${a} km² y Gibraltar 6,8 km².`, cmp_not_s: (n, a) => `${n} mide ${a} km². El año supone que Gibraltar sigue creciendo un 0,27 % al año.`,
    dl: 'Guardar imagen', dl_hint: 'Mantén pulsada la tarjeta para guardarla.', start_over: 'Empezar en 1901', eb_hyp: 'Proyección hipotética',
    hyp: 'Hipotético', hyp_tag: 'Proyección hipotética', proj_area: a => `Área proyectada: ${a} km²`, src_h: 'Fuentes y metodología', big272: 'campos de fútbol<small>más de superficie publicada</small>', leg1901: '1901: 4,86 km²', leg2026: '2026: 6,8 km²', hyp_sub: '', ppp: 'Pendiente de licencia de obras.', u_pitch: 'campos de fútbol', u_since: 'campos de fútbol desde 1901', u_gib: 'Gibraltares', u_wales: 'Andalucías', u_europe: 'Europas', u1_gib: 'Gibraltar', u1_wales: 'Andalucía', u1_europe: 'Europa', pitches_since: n => `<b>${n}</b> campos de fútbol desde 1901`, pitch_word: 'campos', nosize: 'superficie sin confirmar', told_n: (n, w) => `<b>${n}</b> ${n === 1 ? 'persona ha' : 'personas han'} ${w}`,
    reported26: 'Superficie publicada, 2026', model: 'Huella del modelo', calib: 'Huella del modelo, ajustada a 2026',
    tag_model: 'Proyección hipotética · sátira', tag_real: 'Dato real',
    bigger: n => `Más grande que ${n} en superficie`, pct: v => `+${v} % sobre 1901`, times: v => `${v} veces su tamaño de 1901`, million: 'millones',
    send_moment: 'Compártelo', share_y: y => `Compartir ${y}`, share_this: 'Compartir', shares_preview: 'veces compartido, prueba',
    lane: 'Ruta marítima principal del Atlántico al Mediterráneo', lane_closed: 'Ruta marítima principal del Atlántico al Mediterráneo: ¿y si se cerrara?', lane_way: 'Ruta marítima principal del Atlántico al Mediterráneo: con un obstáculo',
    gib: 'Gibraltar hoy', reached: 'alcanzado',
    kick_real: 'Dato real', kick_model: 'Proyección',
    copy_link: 'Copiar enlace', copied: 'Enlace copiado', copy_fail: 'No se puede copiar aquí. Selecciona el texto de arriba.',
    save_hint: 'Mantén pulsada la imagen para guardarla para Instagram o Stories.',
    on_moment: n => `${n} en este momento (prueba, este dispositivo)`,
    fmt_p: 'Post 4:5', fmt_s: 'Story 9:16', fmt_q: 'Cuadrada',
    end_h: 'Pendiente de licencia de obras.',
    end_p: 'La superficie publicada de Gibraltar sí creció un 40 % entre 1901 y 2026, en parte ganando terreno al mar. Todo lo posterior a 2026 es un chiste con calculadora. Nadie tiene previsto llegar tan lejos.',
    replay: 'Volver a 1901', share_all: 'Compartir todo',
    town_h: '¿Es Gibraltar más grande que tu pueblo?', town_label: 'Elige un municipio', town_share: 'Compartir', town_go: 'Ver ese año',
    town_note: 'Solo superficie. Igualar el tamaño de un municipio no es llegar a él.',
    moments_h: 'Elige un momento para compartir', sources_h: 'Fuentes y método',
    sum1: 'Leer toda la cronología', sum2: 'Cómo funciona la proyección', sum3: 'Créditos de datos e imágenes', ck_text: '¿Podemos contar tu visita con Google Analytics? Solo usa cookies si aceptas.', ck_yes: 'Aceptar analítica', ck_no: 'Rechazar analítica', ck_more: 'Cómo usamos la analítica', pv_h: 'Privacidad y cookies', pv_p: 'Esta web no usa cookies propias. Guarda una sola cosa en tu dispositivo: tu elección sobre las cookies, en el almacenamiento local del navegador, para no volver a preguntarte. Nunca se envía a ninguna parte. Google Tag Manager se carga en todas las visitas. Si aceptas la analítica, Google Analytics usa cookies (_ga y _ga_…, que duran hasta dos años) para contar las visitas y saber qué partes de la historia se leen, qué municipios se comparan y qué se comparte. Si la rechazas, o mientras no elijas, no se usan cookies de analítica ni se guarda ningún identificador. Google Analytics sigue recibiendo señales sin cookies: que se ha visto una página o pulsado un botón, la dirección de la página, el tipo de navegador y dispositivo, y tu dirección IP, que Google usa para estimar tu país y dice que no guarda. Estas señales no se pueden relacionar de una visita a otra; Google puede usarlas para estimar el total de visitas. Lo que escribes en una búsqueda nunca sale de tu dispositivo; solo se cuenta su longitud y el municipio que eliges. Puedes cambiar tu elección cuando quieras con el botón Cookies, arriba de la página.', pv_contact: 'Consultas sobre privacidad: ', ck_settings: 'Cambiar la configuración de cookies', ck_short: 'Cookies', ck_cur_g: 'Aceptaste la analítica. Puedes cambiarlo aquí.', ck_cur_d: 'Rechazaste la analítica. Puedes cambiarlo aquí.', a_lang: 'Idioma', a_wa: 'Enviar por WhatsApp', a_fb: 'Compartir en Facebook', a_x: 'Compartir en X', a_cp: 'Copiar enlace', a_close: 'Cerrar', a_fmt: 'Formato de la tarjeta', a_sim: 'Simulador de crecimiento', a_intro: 'Introducción', a_dock: 'Cronología y compartir', a_secs: 'Secciones', a_year: 'Año', htag: 'Hipotético', cmp_fig_load: 'Cargando el contorno…', imcred: 'Imágenes: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">s2maps.eu</a> de EOX', card_bnd: 'Límites: © EuroGeographics', cr_land: 'Superficie: Censo del Imperio británico de 1901; ONU ST/TRI/SER.A/19 (1960); indicadores clave de la Oficina de Estadística de Gibraltar (2026).', cr_recl: 'Terrenos ganados al mar: Informe Anual 2006, p. 35; Statesman’s Year-Book 1913; Royal Engineers Journal 1946; Ministerio de Patrimonio; evaluación de la Estrategia Marina; Plan de Desarrollo de Gibraltar; declaración ambiental de North Mole; Hansard, 30 de marzo de 2017; notas de prensa del Gobierno de abril de 2019, agosto de 2026 y diciembre de 2026. Cada pantalla histórica enlaza sus propias fuentes.', cr_vb: 'Varyl Begg Estate: 652 viviendas, Museo Nacional de Gibraltar. No hay una superficie ganada documentada, así que no hay recuento en campos de fútbol.', cr_muni: 'Superficies municipales: Instituto Geográfico Nacional (IGN), fichero de municipios revisado el 20 de octubre de 2025 (CC BY 4.0 ign.es), usado en todas las comparaciones con España. La Línea: el IGN da 26,67 km² y el Instituto de Estadística y Cartografía de Andalucía (IECA), 19,24 km². Con la cifra del IECA, Gibraltar la superaría en 2413 en lugar de 2534. Contornos municipales: Eurostat GISCO LAU 2024, simplificados. Límites administrativos: © EuroGeographics.', cr_areas: 'Otras superficies: Ciudad del Vaticano, Estado de la Ciudad del Vaticano, unos 0,44 km². Mónaco, Gobierno de Mónaco, 2,08 km² (NDC 2025). Reino Unido 242.742,54 km² y Gales 20.736,74 km², ONS Standard Area Measurements 2024 (Open Government Licence v3.0; contiene datos de OS © Crown copyright and database right 2024). Andalucía, IECA, 87.597 km². España, INE, 505.990 km². Continentes, CIA World Factbook (2023), clasificación por superficie: Asia 44.568.500 km², África 30.065.000, Norteamérica 24.473.000, Sudamérica 17.819.000, Antártida 14.200.000, Europa 9.948.000, Australia 7.741.220. El tamaño de un continente depende de dónde se trace la frontera: según la fuente, Europa mide entre 9,9 y 10,5 millones de km², lo que situaría el momento «más grande que Europa» entre 7296 y 7317.', cr_sat: 'Satélite: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">https://s2maps.eu</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>. Color corregido y reproyectado.', cr_outline: 'Contorno de Gibraltar: geoBoundaries 2021 (Runfola et al.), CC BY 4.0, simplificado.', cr_photos: 'Fotos: Royal Aircraft Establishment / IWM RAE-O 651; Walter Mittelholzer / ETH-Bibliothek Zürich, LBS_MH02-05-0035, dominio público; Lt G. W. Dallison / IWM GM 121; Australian War Memorial P03985.007; M McBey, <a href="https://creativecommons.org/licenses/by/2.0/deed.es" target="_blank" rel="noopener">CC BY 2.0</a>. Virados a azul.',
    method_p: 'La superficie sigue A(y) = 6,8 × exp[ln(6,8 / 4,856) × (y − 2026) / 125] km², un 0,27 % al año, y se duplica cada 257 años. La forma es un contorno simplificado de la frontera de geoBoundaries 2021, fijado en 36,135°N 5,35°O sobre una cuadrícula de áreas iguales y escalado de forma uniforme. Un municipio cuenta como alcanzado cuando el contorno cubre su punto central. Las comparaciones de tamaño usan las superficies municipales del IGN. Que el contorno toque otra costa no significa que el mar entre ambas llegara a cerrarse. Las fechas son orientativas.',
    proto_note: 'Todo lo posterior a 2026 es una proyección hipotética, no una previsión.',
    town_already: n => `Gibraltar <b>ya es más grande</b> que ${n}.`, town_year: (n, y) => `Gibraltar igualaría a ${n} en superficie en <b>${y}</b>.`,
    town_share_already: n => `Gibraltar ya es más grande que ${n}.`, town_share_year: (n, y) => `Gibraltar podría superar a ${n} en ${y}.`,
    town_head_already: n => `Ya es más grande que ${n}`, town_head_year: (n, y) => `${y}: más grande que ${n}`,
    strip_model: 'PROYECCIÓN HIPOTÉTICA', strip_real: 'DATO REAL',
    card_area: a => `Área proyectada: ${a} km²`, card_l0: 'municipios españoles más pequeños que Gibraltar. Mislata incluido.', card_l0a: 'Superficies publicadas. Mislata, 2,03 km² (IGN, 2025). Gibraltar, 6,8 km².', card_real_area: '4,86 km² en 1901. 6,8 km² en 2026.', card_real_line: 'Superficie publicada: un 40 % más desde 1901.',
    stamp1: 'PENDIENTE DE', stamp2: 'LICENCIA DE OBRAS', imagery: 'Imágenes: EOX Sentinel-2 cloudless, CC BY 4.0', projection: ' (proyección)', loading: 'Cargando imágenes de satélite'
  }
};
const t = k => T[lang][k] ?? T.en[k];
const L = (o, k) => (lang === 'es' && o[k + 'Es'] != null) ? o[k + 'Es'] : o[k];

function laea(lat, lon) {
  const p = lat * D2R, l = lon * D2R - ANCHOR[1] * D2R, p0 = ANCHOR[0] * D2R;
  const c = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  const k = Math.sqrt(2 / Math.max(1 + c, 1e-9));
  return [R * k * Math.cos(p) * Math.sin(l), R * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))];
}
function gauge(lat, lon) {
  const [x, y] = laea(lat, lon);
  let g = 0;
  for (const e of EDGES) g = Math.max(g, (e[0] * x + e[1] * y) / e[2]);
  return g;
}
const reachYear = (lat, lon) => Math.ceil(2026 + 2 * Math.log(gauge(lat, lon)) / RATE);

// ---------- places ----------
// r: reach year from the handoff's indicative table where given, else computed by the same model
const PLACES = [
  { n: 'La Línea', lat: 36.16, lon: -5.349, r: 2333, z: [2, 30] },
  { n: 'San Roque', lat: 36.211, lon: -5.383, r: 3207, z: [6, 60] },
  { n: 'Algeciras', lat: 36.132, lon: -5.448, r: 3746, z: [5, 90] },
  { n: 'Los Barrios', lat: 36.185, lon: -5.493, r: 3893, z: [12, 60] },
  { n: 'Ceuta', lat: 35.89028, lon: -5.3075, r: 3757, z: [12, 120] },
  { n: 'Tarifa', lat: 36.012, lon: -5.602, r: 4583, z: [25, 140] },
  { n: 'Estepona', lat: 36.425, lon: -5.147, r: 4210, z: [25, 120] },
  { n: 'Marbella', lat: 36.51, lon: -4.885, r: 4785, z: [40, 200] },
  { n: 'Tangier', ne: 'Tánger', lat: 35.76727, lon: -5.79975, r: 5098, z: [30, 400] },
  { n: 'Cádiz', lat: 36.53, lon: -6.293, r: 5261, z: [80, 400] },
  { n: 'Seville', ne: 'Sevilla', lat: 37.389, lon: -5.995, r: 5301, z: [100, 1500] },
  { n: 'Málaga', lat: 36.72, lon: -4.415, r: 5317, z: [100, 1100] },
  { n: 'Rabat', lat: 34.01325, lon: -6.83255, r: 6126, z: [220, 2600] },
  { n: 'Madrid', lat: 40.4165, lon: -3.70256, r: 6131, z: [220, 4200] },
  { n: 'Lisbon', ne: 'Lisboa', lat: 38.722, lon: -9.139, z: [300, 3200] },
  { n: 'Barcelona', lat: 41.39, lon: 2.17, z: [500, 3200] },
  { n: 'Paris', ne: 'París', lat: 48.8534, lon: 2.3486, r: 6941, z: [700, 6200] },
  { n: 'London', ne: 'Londres', lat: 51.5072, lon: -0.1276, z: [900, 9000] },
  { n: 'Rome', ne: 'Roma', lat: 41.903, lon: 12.496, z: [1500, 9000] },
  { n: 'Berlin', ne: 'Berlín', lat: 52.52, lon: 13.405, z: [1500, 9000] },
  { n: 'Cairo', ne: 'El Cairo', lat: 30.044, lon: 31.236, z: [2500, 9000] },
  { n: 'Morocco', ne: 'Marruecos', lat: 35.18, lon: -5.55, z: [22, 600], c: 'big' },
  { n: 'Bay of Gibraltar', ne: 'Bahía de Algeciras', lat: 36.1, lon: -5.405, z: [4, 16], c: 'sea' },
  { n: 'Strait of Gibraltar', ne: 'Estrecho de Gibraltar', lat: 35.955, lon: -5.62, z: [18, 140], c: 'sea' },
  { n: 'Atlantic', ne: 'Atlántico', lat: 35.95, lon: -7.0, z: [60, 900], c: 'sea' },
  { n: 'Mediterranean', ne: 'Mediterráneo', lat: 36.08, lon: -3.4, z: [60, 900], c: 'sea' },
  { n: 'Atlantic Ocean', ne: 'Océano Atlántico', lat: 30, lon: -30, z: [2200, 9000], c: 'sea' },
  { n: 'Europe', ne: 'Europa', lat: 55, lon: 22, z: [2400, 9000], c: 'big' },
  { n: 'Africa', ne: 'África', lat: 8, lon: 20, z: [2400, 9000], c: 'big' },
  { n: 'Asia', lat: 45, lon: 70, z: [3500, 9000], c: 'big' },
];
PLACES.forEach(p => { if (!p.c && !p.r) p.r = reachYear(p.lat, p.lon); });

// ---------- story ----------
const STOPS = [
  { id: "hook", y: 2026, k: "hook", hold: 0.9, num: "40%", numEs: "40 %", numu: "more reported land area than in 1901", numuEs: "más de superficie publicada que en 1901", share: "Gibraltar’s reported land area is 40% larger than in 1901. What if it never stopped growing?", shareEs: "La superficie publicada de Gibraltar es un 40 % mayor que en 1901. ¿Y si no dejara de crecer?", slug: "", slugEs: "es/", tell: "Share", tellEs: "Compartir" },
  { id: "now", y: 2026, k: "arch", led: 1, hold: 0.9, tag: "Published area", tagEs: "Superficie publicada", head: "Since 1901, Gibraltar’s reported area has grown by [[272]] football pitches.", headEs: "Desde 1901, su superficie publicada ha crecido [[272]] campos de fútbol.", body: "Reported area: 4.86 km² to 6.8 km².", bodyEs: "Superficie publicada: de 4,86 a 6,8 km².", note: "1901: 4.856 km² (census). 2026: 6.8 km² (Statistics Office). The increase, 1.944 km², is about 272 pitches of 105 × 68 m. Measurements were defined differently over the years, so not every square metre is tied to a documented reclamation.", noteEs: "1901: 4,856 km² (censo). 2026: 6,8 km² (Oficina de Estadística). El aumento, 1,944 km², son unos 272 campos de 105 × 68 m. Las mediciones se definieron de forma distinta con los años, así que no todo el aumento está ligado a un relleno documentado.", src: [["1901 Census of the British Empire", "https://www.tradeshouselibrary.org/uploads/4/7/7/2/47723681/census_of_the_british_empire._1901.pdf#page=140"], ["Statistics Office key indicators", "https://www.gibraltar.gov.gi/statistics/key-indicators"]], share: "Gibraltar’s reported land area has grown by the equivalent of 272 football pitches since 1901.", shareEs: "La superficie publicada de Gibraltar ha crecido el equivalente a 272 campos de fútbol desde 1901.", card: "The equivalent of 272 football pitches, in reported land area.", cardEs: "El equivalente a 272 campos de fútbol, en superficie publicada.", slug: "the-numbers", slugEs: "es/los-datos", tr: 0.6 },
  { id: "speed", y: 2026, k: "arch", sea: 1, hold: 0.9, tag: "Published area", tagEs: "Superficie publicada", head: "That’s one every [[5½]] months.", headEs: "Uno cada [[5½]] meses.", body: "On average, for 125 years.", bodyEs: "De media, durante 125 años.", note: "272 pitches in 125 years is one every 5.5 months on average. This is growth in published area, not a count of new land.", noteEs: "272 campos en 125 años son uno cada 5,5 meses de media. Es crecimiento de la superficie publicada, no una medida del terreno nuevo.", src: [["1901 Census of the British Empire", "https://www.tradeshouselibrary.org/uploads/4/7/7/2/47723681/census_of_the_british_empire._1901.pdf#page=140"], ["Statistics Office key indicators", "https://www.gibraltar.gov.gi/statistics/key-indicators"]], share: "Gibraltar’s reported land area grew by the equivalent of a football pitch every 5½ months, on average, for 125 years.", shareEs: "La superficie publicada de Gibraltar creció el equivalente a un campo de fútbol cada cinco meses y medio, de media, durante 125 años.", card: "The equivalent of a football pitch every 5½ months, on average.", cardEs: "El equivalente a un campo de fútbol cada cinco meses y medio, de media.", tr: 0.6, slug: "m/speed", slugEs: "es/m/speed" },
  { id: "dock", y: 1906, date: "1894–1906", k: "real", site: [0], hold: 0.6, cam: { rf: 1.6, lon: -5.3565, lat: 36.1345 }, tag: "Reclaimed land", tagEs: "Terreno ganado al mar", head: "The Navy ran out of room first.", headEs: "La Armada fue la primera en quedarse sin sitio.", body: "The dockyard took about 50 acres from the sea, 1894 to 1906.", bodyEs: "El astillero le ganó al mar unas 20 hectáreas, entre 1894 y 1906.", num: "28", numu: "football pitches", numuEs: "campos de fútbol", note: "About 50 acres (202,343 m², 28.3 pitches) over the whole project, 1894–1906, which began before the 1901 figure.", noteEs: "Unos 50 acres (202.343 m², 28,3 campos) en todo el proyecto, 1894–1906, que empezó antes del dato de 1901.", src: [["Statesman's Year-Book 1913", "https://en.wikisource.org/wiki/Page:Statesman%27s_Year-Book_1913.djvu/221"]], share: "When the Royal Navy ran out of room, Gibraltar made 28 football pitches of land.", shareEs: "Cuando la Armada británica se quedó sin sitio, Gibraltar hizo 28 campos de fútbol de terreno.", card: "The Navy ran out of room first. 28 football pitches.", cardEs: "La Armada se quedó sin sitio primero. 28 campos de fútbol.", tr: 0.65, slug: "m/dock", slugEs: "es/m/dock" },
  { id: "y1941", y: 1941, date: "1941–43", k: "arch", site: [1], img: "a1941", cap: "November 1941. Lt G. W. Dallison / IWM GM 121, public domain", capEs: "Noviembre de 1941. Lt G. W. Dallison / IWM GM 121, dominio público", tag: "Reclaimed land", tagEs: "Terreno ganado al mar", head: "Then the runway went into the bay.", headEs: "Después, la pista se metió en la bahía.", body: "The RAF’s first extension plan, 1941 to 1943.", bodyEs: "El primer plan de ampliación de la RAF, 1941 a 1943.", num: "7", numu: "football pitches, as planned", numuEs: "campos de fútbol, según el plan", note: "About 50,168 m², from the initial 600 × 100 yard extension plan. Not a verified completed total.", noteEs: "Unos 50.168 m², según el plan inicial de 600 × 100 yardas. No es una cifra final comprobada.", src: [["Royal Engineers Journal, 1946", "https://www.instre.org/wp-content/uploads/1946-September-1.pdf#page=67"]], share: "Even Gibraltar’s runway needed more room: 7 football pitches planned in the bay.", shareEs: "Hasta la pista de Gibraltar necesitaba sitio: 7 campos de fútbol previstos en la bahía.", card: "Then the runway went into the bay. 7 football pitches, as planned.", cardEs: "La pista se metió en la bahía. 7 campos de fútbol, según el plan.", hold: 0.6, tr: 0.6, slug: "m/y1941", slugEs: "es/m/y1941" },
  { id: "viaduct", y: 1972, k: "real", site: [2], hold: 0.6, cam: { rf: 1.6, lon: -5.3555, lat: 36.1455 }, tag: "Reclaimed land", tagEs: "Terreno ganado al mar", head: "[[652]] homes on what used to be sea.", headEs: "[[652]] viviendas donde antes había mar.", body: "Varyl Begg Estate, contract awarded 1972.", bodyEs: "Urbanización Varyl Begg, contrato de 1972.", note: "652 homes, Gibraltar National Museum. No documented figure for the area reclaimed has been found, so no pitch count is shown.", noteEs: "652 viviendas, Museo Nacional de Gibraltar. No se ha encontrado una cifra documentada de la superficie ganada, así que no se muestran campos.", src: [["Gibraltar National Museum: Viaduct reclamation", "https://www.gibmuseum.gi/news/viaduct-reclamation-160"]], share: "652 homes in Gibraltar, on what used to be sea.", shareEs: "652 viviendas en Gibraltar donde antes había mar.", card: "652 homes on what used to be sea.", cardEs: "652 viviendas donde antes había mar.", tr: 0.6, slug: "m/viaduct", slugEs: "es/m/viaduct" },
  { id: "y1989", y: 1989, date: "1981–89", k: "real", site: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], hold: 0.8, cam: { rf: 2.2, lon: -5.352, lat: 36.1445 }, tag: "Reclaimed land", tagEs: "Terreno ganado al mar", head: "In 1989 alone: [[38]] football pitches.", headEs: "Solo en 1989: [[38]] campos de fútbol.", body: "The decade also brought Marina Bay.", bodyEs: "En esa década también llegó Marina Bay.", num: "+46", numu: "football pitches, 1981 to 1989", numuEs: "campos de fútbol, de 1981 a 1989", note: "Eleven Annual Report 2006 entries total 325,711 m² (45.6 pitches); the four 1989 entries 273,071 m² (38.25). The same desalination site appears in three phases. A wider Westside figure of about 350,000 m² is a different measure and is not added.", noteEs: "Once entradas del informe anual de 2006 suman 325.711 m² (45,6 campos); las cuatro de 1989, 273.071 m² (38,25). La misma desaladora aparece en tres fases. Una cifra más amplia de Westside, unos 350.000 m², es otra medida y no se suma.", src: [["Government of Gibraltar Annual Report 2006, p.35", "https://www.gibraltar.gov.gi/new/sites/default/files/1/15/ANNUAL_REPORT_2006.pdf#page=35"], ["Ministry for Heritage: heritage stories", "https://www.ministryforheritage.gi/explore-our-heritage/gibraltar-heritage-stories"]], share: "In 1989 alone, Gibraltar added 38 football pitches of land.", shareEs: "Solo en 1989, Gibraltar sumó 38 campos de fútbol de terreno.", card: "In 1989 alone: 38 football pitches.", cardEs: "Solo en 1989: 38 campos de fútbol.", tr: 0.6, slug: "m/y1989", slugEs: "es/m/y1989" },
  { id: "y2017", y: 2017, date: "2005–17", k: "real", site: [14, 15, 16, 17], hold: 0.7, cam: { rf: 2.4, lon: -5.352, lat: 36.1445 }, tag: "Reclaimed land", tagEs: "Terreno ganado al mar", head: "[[Five]] football pitches became more than 500 homes.", headEs: "[[Cinco]] campos de fútbol, más de 500 viviendas.", body: "That was Mid Harbour alone.", bodyEs: "Y solo en Mid Harbour.", num: "+16", numu: "football pitches, 2005 to 2017", numuEs: "campos de fútbol, de 2005 a 2017", note: "Eastern Beach 63,280 m² (2005); Mid Harbour 34,500 m² and over 500 homes (2009–10); Eastside plot +16,500 m² (2012–17). Total 114,280 m², 16 pitches. The North Mole reclamation (under 10,000 m², as planned) is ringed on the map but not counted.", noteEs: "Eastern Beach 63.280 m² (2005); Mid Harbour 34.500 m² y más de 500 viviendas (2009–10); parcela de Eastside +16.500 m² (2012–17). Total 114.280 m², 16 campos. El relleno del North Mole (menos de 10.000 m², según el plan) aparece marcado en el mapa pero no se cuenta.", src: [["Government of Gibraltar Annual Report 2006, p.35", "https://www.gibraltar.gov.gi/new/sites/default/files/1/15/ANNUAL_REPORT_2006.pdf#page=35"], ["Marine Strategy assessment, p.14", "https://www.gibraltar.gov.gi/uploads/documents/environment/marine-monitoring/MSFD_Updated_Assessment_Good_Environmental_Status_BGTW_FINAL.pdf#page=14"], ["Gibraltar Development Plan, p.104", "https://www.gibraltar.gov.gi/new/sites/default/files/HMGoG_Documents/Parts_I_%26_II.pdf#page=104"], ["Hansard, 30 March 2017", "https://www.parliament.gi/uploads/contents/hansard/hansard_2017/thursday_30_march_2017_afternoon_session.pdf#page=4"], ["North Mole power station environmental statement", "https://www.gibraltar.gov.gi/new/sites/default/files/HMGoG_Documents/North%20Mole%20Power%20Station%20-%20Engain%20Environmental%20Statement%20Volume%201%20Main%20Report%20%28Part%201%20of%204%29.pdf#page=128"]], share: "In Gibraltar, five football pitches of new land became more than 500 homes.", shareEs: "En Gibraltar, cinco campos de fútbol de terreno nuevo dieron para más de 500 viviendas.", card: "Five football pitches became more than 500 homes.", cardEs: "Cinco campos de fútbol, más de 500 viviendas.", tr: 0.6, slug: "m/y2017", slugEs: "es/m/y2017" },
  { id: "y2012", y: 2022, k: "arch", img: "a2014", cap: "Westside, 2014. M McBey, CC BY 2.0", capEs: "Westside, 2014. M McBey, CC BY 2.0", tag: "Census", tagEs: "Censo", head: "In 2022, four in ten residents lived in the Reclamation Areas.", headEs: "En 2022, cuatro de cada diez vecinos vivían en las zonas de relleno.", body: "2022 census: 14,895 of 37,314 people in the seven main residential areas.", bodyEs: "Censo de 2022: 14.895 de 37.314 personas en las siete zonas residenciales principales.", num: "40%", numEs: "40 %", numu: "", numuEs: "", note: "2022 census, Figure 39: 14,895 of the 37,314 people counted in seven main residential areas (39.9%) lived in the Reclamation Areas, a census district. In 2012 it was 13,356 of 31,604 (42.3%).", noteEs: "Censo de 2022, figura 39: 14.895 de las 37.314 personas contadas en siete zonas residenciales principales (39,9 %) vivían en las Reclamation Areas, un distrito del censo. En 2012 eran 13.356 de 31.604 (42,3 %).", src: [["Census of Gibraltar 2022", "https://www.gibraltar.gov.gi/uploads/statistics/2025/Census/Census%20of%20Gibraltar%202022%20-%20Report.pdf"], ["Marine Strategy assessment, p.14", "https://www.gibraltar.gov.gi/uploads/documents/environment/marine-monitoring/MSFD_Updated_Assessment_Good_Environmental_Status_BGTW_FINAL.pdf#page=14"]], share: "In the 2022 census, four in ten of Gibraltar’s residents lived in the Reclamation Areas.", shareEs: "En el censo de 2022, cuatro de cada diez vecinos de Gibraltar vivían en las zonas de relleno.", card: "In 2022, four in ten residents lived in the Reclamation Areas.", cardEs: "En 2022, cuatro de cada diez vecinos vivían en las zonas de relleno.", hold: 0.8, tr: 0.6, slug: "m/y2012", slugEs: "es/m/y2012" },
  { id: "plans", y: 2026, k: "real", site: [], hold: 0.6, cam: { rf: 1.9, lon: -5.358, lat: 36.142 }, fut: 1, tag: "Planned", tagEs: "Previsto", head: "And it still isn’t finished.", headEs: "Y aún no ha terminado.", body: "Work has begun at Westview. Victoria Keys has revised plans.", bodyEs: "Westview ya está en obras. Victoria Keys tiene un plan revisado.", num: "14", numu: "football pitches planned in two schemes", numuEs: "campos de fútbol previstos en dos proyectos", note: "Westview: 47,000 m², approved 28 May 2026. Site works began on 21 September 2026. We have not seen a report of any finished land. Victoria Keys, revised December 2026: 52,250 m² newly proposed, plus 16,750 m² already reclaimed, not counted here. The two new areas come to 99,250 m², about 13.9 pitches. This land is planned. It is not part of today’s 6.8 km². The original 2019 Victoria Keys plan (up to 60,000 m²) was replaced.", noteEs: "Westview: 47.000 m², aprobado el 28 de mayo de 2026. Los trabajos empezaron el 21 de septiembre de 2026. No nos consta que haya terreno terminado. Victoria Keys, revisado en diciembre de 2026: 52.250 m² nuevos, más 16.750 m² ya ganados, no contados aquí. Las dos superficies nuevas suman 99.250 m², unos 13,9 campos. Es terreno previsto: no forma parte de los 6,8 km² de hoy. El plan original de Victoria Keys de 2019 (hasta 60.000 m²) se sustituyó.", src: [["Gibraltar Chronicle, October 2026", "https://www.chronicle.gi/westside-reclamation-to-cost-59m/"], ["Government press release, August 2026", "https://www.gibraltar.gov.gi/press-releases/government-confirms-westside-reclamation-will-be-exclusively-affordable-housing-6272026-12276"], ["Government press release, December 2026", "https://www.gibraltar.gov.gi/press-releases/government-signs-new-agreement-to-deliver-around-300-co-ownership-homes-on-victoria-keys-at-coaling-island-9862026-12685"], ["Government press release, April 2019", "https://www.gibraltar.gov.gi/press-releases/major-in-harbour-reclamation-at-coaling-island-victoria-keys-commercial-terms-agreed-2612019-4829"]], share: "Gibraltar still isn’t finished: two schemes would add about 14 more football pitches.", shareEs: "Gibraltar aún no ha terminado: dos proyectos sumarían unos 14 campos de fútbol más.", card: "And it still isn’t finished. Two schemes would add about 14 football pitches.", cardEs: "Y aún no ha terminado. Dos proyectos sumarían unos 14 campos de fútbol.", tr: 0.6, slug: "m/plans", slugEs: "es/m/plans" },
  { id: "league0", y: 2026, k: "arch", league: 1, hold: 0.9, tag: "Size comparison, by area", tagEs: "Comparación de tamaño, en superficie", head: "Gibraltar is already bigger than [[388]] Spanish municipalities.", headEs: "Gibraltar ya es más grande que [[388]] municipios españoles.", body: "Mislata and Tomares among them. Published areas, IGN 2025.", bodyEs: "Entre ellos, Mislata y Tomares. Superficies publicadas, IGN 2025.", note: "By area only, using IGN’s official municipal areas (revised 20 October 2025): 388 of Spain’s 8,132 municipalities are under 6.8 km². Gibraltar’s figure is rounded: at 6.75 km² it would be 384, at 6.85 km² 394.", noteEs: "Solo superficie, con las superficies oficiales del IGN (revisión del 20 de octubre de 2025): 388 de los 8.132 municipios de España miden menos de 6,8 km². La cifra de Gibraltar está redondeada: con 6,75 km² serían 384 y con 6,85 km², 394.", src: [["IGN, municipalities (revised 20 October 2025)", "https://www.ign.es/resources/ane/Informacion_Geografica_Destacada/IGN_INFOGEO_MUNICIPIOS.html"]], share: "By published area, Gibraltar is already bigger than 388 Spanish municipalities, including Mislata and Portugalete (IGN, 2025).", shareEs: "En superficie publicada, Gibraltar ya es más grande que 388 municipios españoles, entre ellos Mislata y Portugalete (IGN, 2025).", card: "Already bigger than 388 Spanish municipalities.", cardEs: "Ya es más grande que 388 municipios españoles.", slug: "already-bigger", slugEs: "es/ya-mas-grande", tr: 0.6 },
  { id: "compare", y: 2026, k: "model", cmp: 1, hold: 0.8, tag: "Size comparison, by area", tagEs: "Comparación de tamaño, en superficie", head: "Compare Gibraltar with any municipality in Spain.", headEs: "Compara Gibraltar con cualquier municipio de España.", body: "All 8,132 of them.", bodyEs: "Los 8.132.", share: "Compare Gibraltar with any of Spain’s 8,132 municipalities.", shareEs: "Compara Gibraltar con cualquiera de los 8.132 municipios de España.", card: "Compare Gibraltar with any municipality in Spain.", cardEs: "Compara Gibraltar con cualquier municipio de España.", slug: "compare", slugEs: "es/comparar", tr: 0.6 },
  { id: "turn", y: 2026, k: "model", hold: 0.7, head: "What if it never stopped?", headEs: "¿Y si no parara nunca?", num: "0.27%", numEs: "0,27 %", numu: "a year, the average since 1901", numuEs: "al año, la media desde 1901", note: "0.27% is the rounded compound annual rate between 4.856 km² in 1901 and 6.8 km² in 2026. From here on everything is a hypothetical projection at that rate, keeping Gibraltar’s shape and position.", noteEs: "El 0,27 % es la tasa anual compuesta, redondeada, entre 4,856 km² en 1901 y 6,8 km² en 2026. A partir de aquí todo es una proyección hipotética a ese ritmo, con la forma y la posición de Gibraltar.", src: [["Statistics Office key indicators", "https://www.gibraltar.gov.gi/statistics/key-indicators"]], share: "Gibraltar has grown 0.27% a year since 1901. What if it never stopped?", shareEs: "Gibraltar ha crecido un 0,27 % al año desde 1901. ¿Y si no parara nunca?", card: "What if it never stopped?", cardEs: "¿Y si no parara nunca?", tr: 0.6, slug: "m/turn", slugEs: "es/m/turn" },
  { id: "reveal", y: 2026, k: "model", stamp: 1, hold: 0.5, tr: 0.5 },
  { id: "l2050", y: 2050, k: "model", life: 1, hold: 0.7, tag: "By area", tagEs: "En superficie", head: "By 2050, it has added a Vatican City, with room to spare.", headEs: "En 2050 ya ha sumado un Vaticano, y le sobra sitio.", note: "At 0.27% a year, Gibraltar would gain 0.45 km² by 2050. Vatican City is about 0.44 km².", noteEs: "Al 0,27 % anual, Gibraltar ganaría 0,45 km² en 2050. El Vaticano mide unos 0,44 km².", src: [["Vatican City State: geography", "https://www.vaticanstate.va/en/state-and-government/general-informations/geography.html"]], share: "At its historical rate, Gibraltar would add a Vatican City’s worth of land by 2050, with room to spare.", shareEs: "A su ritmo histórico, Gibraltar sumaría un Vaticano de terreno en 2050, y le sobraría sitio.", card: "By 2050: a Vatican City, with room to spare.", cardEs: "En 2050: un Vaticano, y sobra sitio.", tr: 0.6, slug: "m/l2050", slugEs: "es/m/l2050" },
  { id: "l2126", y: 2126, k: "model", life: 1, hold: 0.7, tr: 0.6, tag: "By area", tagEs: "En superficie", head: "By 2126, it has added a whole Monaco.", headEs: "En 2126 ya ha sumado un Mónaco entero.", note: "At 0.27% a year, Gibraltar would gain 2.10 km² by 2126. Monaco reports 2.08 km².", noteEs: "Al 0,27 % anual, Gibraltar ganaría 2,10 km² en 2126. Mónaco declara 2,08 km².", src: [["Monaco NDC 2025, p.9", "https://unfccc.int/sites/default/files/2025-07/NDC_2025_Monaco.pdf#page=9"]], share: "At its historical rate, Gibraltar would add a whole Monaco by 2126.", shareEs: "A su ritmo histórico, Gibraltar sumaría un Mónaco entero en 2126.", card: "By 2126: a whole Monaco.", cardEs: "En 2126: un Mónaco entero.", slug: "m/l2126", slugEs: "es/m/l2126" },
  { id: "cadiz", y: 2247, k: "model", league: 1, hold: 0.6, tr: 0.6, tag: "By area", tagEs: "En superficie", head: "Bigger than Cádiz.", headEs: "Más grande que Cádiz.", body: "Fuengirola went past in 2181.", bodyEs: "A Fuengirola la adelantó en 2181.", share: "At its historical rate, Gibraltar would be bigger than Cádiz by 2247. By area.", shareEs: "A su ritmo histórico, Gibraltar sería más grande que Cádiz en 2247. En superficie.", card: "Bigger than Cádiz, by area.", cardEs: "Más grande que Cádiz, en superficie.", slug: "bigger-than-cadiz", slugEs: "es/mas-grande-que-cadiz" },
  { id: "linea", y: 2333, k: "model", league: 1, hold: 0.6, tr: 0.55, pt: [36.16, -5.349], tag: "On the map", tagEs: "En el mapa", head: "Gibraltar reaches the centre of La Línea.", headEs: "Gibraltar llega al centro de La Línea.", body: "Bigger than La Línea? Not until 2534.", bodyEs: "¿Más grande que La Línea? No hasta 2534.", note: "The projected outline covers La Línea’s centre in 2333. By area, IGN gives La Línea 26.67 km² (2534); Andalusia’s statistics institute (IECA) gives 19.24 km², which would make it 2413. Every comparison here uses IGN, for consistency.", noteEs: "El contorno proyectado cubre el centro de La Línea en 2333. En superficie, el IGN da a La Línea 26,67 km² (2534); el instituto de estadística de Andalucía (IECA) da 19,24 km², que lo dejaría en 2413. Todas las comparaciones usan el IGN, por coherencia.", src: [["IGN, municipalities (revised 20 October 2025)", "https://www.ign.es/resources/ane/Informacion_Geografica_Destacada/IGN_INFOGEO_MUNICIPIOS.html"], ["IECA, La Línea de la Concepción", "https://www.juntadeandalucia.es/institutodeestadisticaycartografia/institutodeestadisticaycartografia/sima/ficha.htm?mun=11022"]], share: "If it never stopped growing, Gibraltar would reach the centre of La Línea in 2333.", shareEs: "Si no dejara de crecer, Gibraltar llegaría al centro de La Línea en 2333.", card: "Reaches the centre of La Línea.", cardEs: "Llega al centro de La Línea.", slug: "reaches-la-linea", slugEs: "es/llega-a-la-linea" },
  { id: "madrid", y: 3693, k: "model", league: 1, hold: 0.6, tr: 0.55, tag: "By area", tagEs: "En superficie", head: "Bigger than Madrid.", headEs: "Más grande que Madrid.", body: "Only 35 Spanish municipalities are bigger now.", bodyEs: "Ya solo hay 35 municipios españoles más grandes.", share: "At its historical rate, Gibraltar would one day be bigger than Madrid. By area.", shareEs: "A su ritmo histórico, Gibraltar algún día sería más grande que Madrid. En superficie.", card: "Bigger than Madrid, by area.", cardEs: "Más grande que Madrid, en superficie.", slug: "bigger-than-madrid", slugEs: "es/mas-grande-que-madrid" },
  { id: "ceuta", y: 3757, k: "model", hold: 0.5, tr: 0.45, pt: [35.89028, -5.3075], tag: "On the map", tagEs: "En el mapa", head: "Gibraltar reaches Africa.", headEs: "Gibraltar llega a África.", body: "First stop: Ceuta.", bodyEs: "Primera parada: Ceuta.", share: "If it never stopped growing, Gibraltar would reach Africa.", shareEs: "Si no dejara de crecer, Gibraltar llegaría a África.", card: "Reaches Africa.", cardEs: "Llega a África.", slug: "reaches-africa", slugEs: "es/llega-a-africa" },
  { id: "detour", y: 3903, k: "model", hold: 0.7, tr: 0.45, cam: { rf: 6300, lon: 13, lat: 3 }, tag: "On the map", tagEs: "En el mapa", head: "What if Gibraltar closed the Mediterranean’s front door?", headEs: "¿Y si Gibraltar cerrara la puerta del Mediterráneo?", body: "Ships from the Atlantic would have to go round Africa and through Suez.", bodyEs: "Los barcos del Atlántico tendrían que rodear África y pasar por Suez.", share: "What if Gibraltar closed the Mediterranean’s front door?", shareEs: "¿Y si Gibraltar cerrara la puerta del Mediterráneo?", card: "What if Gibraltar closed the Mediterranean’s front door?", cardEs: "¿Y si Gibraltar cerrara la puerta del Mediterráneo?", slug: "front-door", slugEs: "es/la-puerta" },
  { id: "allmuni", y: 4087, k: "model", league: 1, hold: 0.5, tr: 0.4, tag: "By area", tagEs: "En superficie", head: "Bigger than every municipality in Spain.", headEs: "Más grande que cualquier municipio de España.", body: "Even Cáceres, the largest, at 1,750 km².", bodyEs: "Incluso Cáceres, el mayor, con 1.750 km².", share: "If it never stopped growing, Gibraltar would be bigger than every municipality in Spain.", shareEs: "Si no dejara de crecer, Gibraltar sería más grande que cualquier municipio de España.", card: "Bigger than every municipality in Spain.", cardEs: "Más grande que cualquier municipio de España.", slug: "bigger-than-every-town", slugEs: "es/mas-grande-que-todos" },
  { id: "spain", y: 6191, k: "model", hold: 0.5, tr: 0.4, pt: [40.4165, -3.70256], tag: "By area", tagEs: "En superficie", head: "Spain is now the smaller neighbour.", headEs: "España es ahora el vecino pequeño.", body: "By area.", bodyEs: "En superficie.", share: "What if Gibraltar became bigger than Spain?", shareEs: "¿Y si Gibraltar fuera más grande que España?", card: "Spain is now the smaller neighbour.", cardEs: "España es ahora el vecino pequeño.", slug: "bigger-than-spain", slugEs: "es/mas-grande-que-espana" },
  { id: "asia", y: 7854, k: "model", hold: 1.0, tr: 0.4, stamp: 2, tag: "By area", tagEs: "En superficie", head: "Bigger than Asia.", headEs: "Más grande que Asia.", share: "Bigger than Asia. Planning permission pending.", shareEs: "Más grande que Asia. Pendiente de licencia de obras.", card: "Bigger than Asia. Planning permission pending.", cardEs: "Más grande que Asia. Pendiente de licencia de obras.", slug: "bigger-than-asia", slugEs: "es/mas-grande-que-asia" },
  { id: "sim", y: 7854, k: "model", sim: 1, hold: 1.2, tr: 0.5, head: "Your turn.", headEs: "Te toca.", body: "Pick a year. Or a town.", bodyEs: "Elige un año. O un pueblo.", share: "What if Gibraltar never stopped growing? Pick a year.", shareEs: "¿Y si Gibraltar no dejara de crecer? Elige un año.", card: "What if Gibraltar never stopped growing?", cardEs: "¿Y si Gibraltar no dejara de crecer?", slug: "#sim", slugEs: "es/#sim" },
];
// documented reclamation, Government of Gibraltar Annual Report 2006 p.35, plus Mid Harbour 2009-10
// [start, end, English, Spanish, m² counted (0 = size not confirmed), size shown if not m²]
const PROJECTS = [
  [1894, 1906, 'Naval Dockyard', 'Astillero naval', 202343, null, 1901],
  [1941, 1943, 'Airfield runway', 'Pista del aeródromo', 50168, '~50,000 m²'],
  [1972, 1972, 'Viaduct reclamation, Varyl Begg Estate', 'Relleno del Viaducto, Varyl Begg', 0, '652 homes'],
  [1981, 1981, 'VIE Distiller', 'Desaladora VIE', 9000], [1982, 1982, 'Container Berth', 'Muelle de contenedores', 5550], [1984, 1984, 'VIE Distiller', 'Desaladora VIE', 5400], [1986, 1986, 'Viaduct', 'Viaducto', 2400], [1987, 1987, 'Waterport Coach Park', 'Aparcamiento de Waterport', 8720], [1987, 1987, 'Marina Bay', 'Marina Bay', 14800], [1988, 1988, 'VIE Distiller', 'Desaladora VIE', 6770],
  [1989, 1989, 'Eastern Beach', 'Eastern Beach', 6840], [1989, 1989, 'Reclamation Area 1', 'Relleno, zona 1', 196271], [1989, 1989, 'Reclamation Areas 2 & 3', 'Relleno, zonas 2 y 3', 60210], [1989, 1989, 'Reclamation Area 4', 'Relleno, zona 4', 9750],
  [2005, 2005, 'Eastern Beach', 'Eastern Beach', 63280], [2009, 2010, 'Mid Harbour', 'Mid Harbour', 34500],
  [2012, 2017, 'Eastside', 'Eastside', 16500], [2014, 2015, 'North Mole', 'North Mole', 0, '<10,000 m²'],
  [2019, 2024, 'Victoria Keys', 'Victoria Keys', 0]];
// league ladder: name, km², year Gibraltar would pass it, outline in km around its centroid (IGN areas, Eurostat GISCO 2024 outlines)
const LADDER = [["Lekeitio",1.79,null,[[-0.538,1.268],[-0.099,1.058],[0.538,-0.038],[1.037,0.261],[0.59,-0.767],[0.244,-0.985],[0.41,-1.294],[0.229,-1.463],[-0.645,-0.091]]],["Mislata",2.03,null,[[-0.058,1.071],[0.801,0.579],[0.759,-0.106],[0.235,-0.792],[-0.106,-0.636],[-1.083,-1.0]]],["Portugalete",3.14,null,[[-0.508,-0.464],[-1.303,-0.054],[-0.731,0.835],[0.037,1.123],[0.596,0.472],[1.295,0.201],[0.763,-0.432],[0.658,-0.86],[0.657,-1.065],[0.818,-1.277],[-0.004,-1.048]]],["Mundaka",4.08,null,[[-0.388,1.527],[0.558,1.322],[1.137,0.164],[1.293,-0.712],[0.216,-0.68],[-0.476,-1.045],[-0.44,-1.554],[-0.858,-1.587],[-1.036,-0.678],[-1.717,-0.698],[-0.487,0.251]]],["Tomares",5.22,null,[[0.195,1.085],[1.457,0.671],[2.204,1.015],[2.232,0.874],[-0.248,-1.362],[-0.725,-1.518],[-1.052,-1.25],[-1.337,0.552],[-0.474,1.066]]],["Zugarramurdi",5.46,null,[[1.048,0.355],[1.134,0.21],[1.219,-0.563],[-0.112,-1.657],[-0.897,-1.315],[-0.804,1.411],[0.081,1.863],[0.536,0.83]]],["Benamocarra",5.74,null,[[-1.53,0.82],[-0.172,1.456],[0.668,1.486],[0.913,1.384],[1.218,0.391],[0.711,-0.824],[-0.088,-1.803],[-0.941,-1.81],[-0.651,0.402]]],["Fuengirola",10.31,2181,[[-1.342,-4.336],[-1.96,-3.426],[-1.435,-2.349],[-1.552,-1.415],[-1.146,-0.104],[0.683,3.052],[1.677,3.272],[1.796,2.024],[2.187,1.441],[0.31,-0.403],[-0.158,-1.425],[-0.107,-1.994],[-0.642,-2.5]]],["Cádiz",12.3,2247,[[2.034,-5.481],[1.445,-5.144],[0.447,-2.095],[-2.116,3.185],[-2.682,3.758],[-3.473,3.944],[-3.571,4.627],[-1.815,5.363],[-2.04,4.496],[-1.398,4.131],[-0.584,4.369],[-1.145,3.487],[-0.377,1.929],[0.206,1.589],[0.763,0.699],[0.041,-0.573],[0.701,-2.197],[1.173,-2.81],[1.92,-3.149],[3.027,-3.314],[3.458,-2.967],[3.096,-4.836]]],["Torremolinos",19.91,2425,[[-1.74,1.701],[-1.129,1.164],[0.309,1.528],[0.695,1.368],[1.778,2.785],[3.2,2.485],[3.53,2.15],[2.527,0.632],[0.578,-2.917],[-1.598,-2.009],[-2.995,-0.535],[-4.069,-0.528],[-3.846,-0.229],[-3.076,0.169],[-2.189,1.529]]],["La Línea",26.67,2534,[[-2.608,-3.537],[-2.155,-2.678],[-1.591,-2.261],[-1.664,1.506],[-0.48,2.744],[-0.291,3.933],[0.155,4.741],[1.379,4.926],[2.788,4.098],[2.165,2.944],[1.158,-0.339],[0.17,-5.348],[-0.808,-5.327],[-1.544,-4.213]]],["Benidorm",38.51,2670,[[-3.827,5.127],[-3.115,3.909],[-0.972,2.381],[-0.301,1.372],[2.961,1.703],[5.299,-0.832],[4.731,-1.687],[2.778,-3.317],[2.008,-3.072],[1.505,-2.356],[-1.095,-2.027],[-2.195,-2.344],[-3.024,-3.48],[-4.0,0.675],[-2.601,1.746],[-3.314,3.11],[-4.4,4.056],[-4.386,4.512],[-5.002,5.541],[-5.012,6.118]]],["Bilbao",41.34,2697,[[1.949,-0.905],[1.399,-1.426],[2.45,-3.026],[2.219,-3.76],[0.715,-4.406],[-0.725,-4.029],[-0.975,-3.282],[-2.783,-2.242],[-3.816,-1.07],[-3.278,-0.521],[-2.779,0.475],[-3.237,2.355],[-2.789,3.417],[-2.869,4.223],[-2.382,4.425],[-1.339,3.715],[-0.776,3.722],[-0.86,3.272],[-0.566,2.914],[1.483,2.273],[1.749,2.745],[1.743,3.414],[2.219,3.451],[3.007,2.634],[2.979,1.872],[4.625,1.253],[4.109,0.148],[2.607,-0.952]]],["San Sebastián",60.89,2840,[[-2.252,-2.844],[-3.232,-1.336],[-3.857,-1.041],[-4.991,-0.782],[-7.698,-1.156],[-7.831,-0.553],[-7.576,0.296],[-1.884,1.981],[-1.272,1.674],[-0.729,1.949],[-0.94,1.396],[-0.293,1.265],[0.098,1.634],[-0.085,2.255],[1.106,2.398],[1.468,3.224],[2.144,3.499],[4.721,3.067],[4.17,2.453],[4.182,1.726],[5.312,1.773],[5.951,1.232],[6.038,-1.063],[5.115,-0.404],[3.901,-0.386],[3.703,-0.831],[3.877,-1.522],[2.939,-2.231],[2.578,-3.123],[1.913,-3.225],[0.505,-2.442],[-0.163,-2.92]]],["Granada",88.11,2978,[[7.217,3.488],[8.286,2.167],[7.848,1.451],[8.335,0.545],[6.579,-0.684],[6.033,-1.81],[4.794,-1.635],[3.66,-2.908],[2.914,-2.827],[1.1,-3.624],[0.524,-4.364],[1.144,-4.943],[-1.092,-5.38],[-1.644,-5.109],[-1.386,-3.686],[-2.275,-2.757],[-5.555,-2.685],[-5.829,-1.597],[-5.441,-1.291],[-5.866,-0.788],[-9.542,0.288],[-9.507,1.866],[-8.589,2.48],[-5.442,2.342],[-4.899,1.508],[-3.767,1.774],[-2.906,2.719],[-1.026,3.246],[0.071,2.547],[2.195,2.828],[3.17,4.252],[6.529,2.718]]],["Barcelona",100.68,3027,[[4.828,3.651],[4.486,3.495],[4.538,2.81],[5.677,1.496],[6.198,1.348],[3.821,-1.483],[1.792,-6.011],[2.634,-3.719],[2.443,-2.555],[1.787,-4.463],[0.451,-5.989],[-0.13,-6.238],[-0.173,-7.17],[0.507,-6.598],[-0.168,-8.698],[-2.77,-8.594],[-4.307,-7.085],[-1.23,-5.835],[-1.658,-5.042],[-1.536,-4.169],[-2.661,-2.591],[-3.586,-2.63],[-3.552,-1.695],[-4.245,-1.423],[-4.605,-0.714],[-4.166,0.219],[-4.406,0.816],[-5.668,0.944],[-6.277,0.271],[-6.847,0.705],[-6.209,1.611],[-6.196,2.599],[-6.597,2.771],[-6.757,3.804],[-5.446,3.141],[-4.769,3.544],[-2.761,2.867],[-1.461,5.17],[0.914,5.532],[1.275,6.6],[2.327,7.413],[2.849,7.442],[2.978,6.543],[4.441,4.82]]],["Marbella",117.15,3083,[[-11.476,-6.052],[-12.11,-1.851],[-10.028,-0.52],[-9.797,0.786],[-8.346,2.519],[-5.823,3.028],[-4.01,4.498],[-3.337,3.926],[-0.875,3.747],[0.996,1.927],[2.888,1.866],[6.656,3.514],[12.683,0.761],[13.041,-0.064],[12.58,-2.194],[12.997,-3.078],[12.111,-3.305],[1.567,-0.761],[-3.005,-0.971],[-5.386,-1.759],[-6.691,-3.326],[-8.958,-4.118]]],["Sevilla",142.0,3155,[[-4.014,-8.081],[-5.564,-6.543],[-6.079,-0.217],[-5.016,2.276],[-3.221,3.534],[-4.363,4.345],[-4.922,5.43],[-5.065,3.202],[-5.69,3.118],[-6.444,5.509],[-5.995,5.803],[-4.751,5.527],[-3.875,6.099],[0.495,6.627],[3.297,6.073],[4.567,5.499],[7.992,1.033],[10.175,0.362],[12.158,0.653],[12.102,-0.3],[6.027,-0.785],[1.227,-2.867],[1.519,-3.403],[1.119,-4.427],[-1.159,-8.779]]],["Málaga",395.55,3535,[[-4.641,-13.525],[-6.39,-12.891],[-7.471,-14.308],[-9.292,-14.512],[-9.901,-13.974],[-8.942,-8.966],[-8.258,-8.104],[-11.066,-8.054],[-13.58,-5.486],[-14.356,-3.062],[-14.0,-0.111],[-14.579,1.839],[-12.389,1.611],[-11.315,0.349],[-8.116,1.428],[-6.574,3.326],[-3.834,5.141],[-3.683,9.089],[-2.082,8.132],[-0.06,9.2],[2.444,8.637],[3.581,9.92],[4.748,13.911],[8.466,11.812],[9.323,10.436],[12.255,10.059],[11.859,8.735],[12.666,7.347],[14.029,7.786],[14.455,6.019],[13.468,5.639],[12.711,3.444],[11.431,3.024],[11.946,1.959],[10.886,0.872],[10.582,-1.378],[9.646,-2.327],[9.783,-3.15],[10.711,-3.184],[9.589,-4.139],[9.787,-6.048],[2.963,-5.019],[0.932,-6.005],[0.628,-5.561],[-2.673,-11.329]]],["Madrid",605.77,3693,[[-11.649,-7.659],[-7.178,-7.806],[-6.661,-6.992],[-7.122,-5.084],[-6.289,-2.839],[-7.778,-2.351],[-9.108,-0.29],[-11.665,-0.1],[-11.977,4.431],[-13.216,5.027],[-14.389,8.753],[-16.162,11.32],[-15.843,13.263],[-10.2,14.349],[-9.351,14.994],[-9.646,15.938],[-8.904,14.782],[-6.715,15.03],[-1.193,13.059],[2.412,17.038],[3.097,19.367],[4.968,18.976],[7.961,14.005],[6.172,12.102],[3.982,12.425],[2.998,13.954],[-0.086,12.36],[2.214,7.688],[1.759,6.778],[3.249,5.242],[6.908,4.974],[8.244,3.99],[12.057,5.088],[12.069,4.081],[14.474,0.307],[14.014,-2.04],[10.045,-3.56],[10.424,-5.866],[13.205,-6.016],[14.011,-5.002],[14.965,-6.125],[14.891,-8.022],[13.053,-8.124],[12.056,-12.155],[9.62,-15.541],[9.568,-16.424],[10.205,-16.634],[7.386,-16.723],[4.04,-14.671],[0.311,-15.992],[-0.929,-15.722],[-2.397,-14.412],[-2.164,-11.102],[-5.1,-11.91],[-9.665,-11.087]]],["Zaragoza",974.0,3870,[[17.739,6.71],[11.325,4.518],[9.393,2.646],[9.964,-1.352],[13.433,-3.685],[10.479,-7.849],[11.414,-9.718],[13.361,-8.962],[11.116,-10.649],[20.467,-16.597],[19.005,-18.144],[20.199,-18.884],[20.004,-20.943],[19.266,-21.506],[16.053,-20.076],[8.427,-25.394],[4.451,-20.96],[0.753,-21.549],[0.731,-20.257],[-1.535,-18.115],[-0.83,-15.79],[-1.707,-12.551],[-0.648,-11.392],[0.762,-12.189],[1.457,-10.736],[-0.17,-8.2],[-4.613,-14.693],[-8.644,-11.561],[-9.596,-7.342],[-12.229,-6.719],[-15.822,-4.1],[-20.544,-3.776],[-19.303,-2.375],[-18.355,1.325],[-20.083,4.341],[-16.938,7.053],[-16.239,7.321],[-15.5,4.545],[-13.531,3.338],[-10.235,4.205],[-15.179,8.303],[-9.365,4.803],[-7.367,5.365],[-7.244,3.838],[-9.342,3.049],[-8.726,1.924],[-6.944,1.136],[-4.012,2.824],[-3.312,4.611],[-6.769,7.972],[-11.693,12.155],[-16.248,13.468],[-15.072,17.877],[-12.573,21.221],[-12.662,22.633],[-4.369,27.282],[-2.393,27.623],[-0.507,21.951],[3.566,17.866],[1.523,17.529],[-0.778,12.123],[4.096,11.36],[5.721,6.503],[8.257,5.084],[10.183,7.972],[10.791,12.889],[11.339,11.8],[13.381,11.521],[16.271,12.386],[19.544,10.178],[17.678,8.414]]],["Cáceres",1750.23,4087,[[-2.212,9.889],[-2.604,13.35],[0.19,15.717],[-8.406,19.732],[-9.312,22.753],[-3.323,22.35],[-0.201,18.676],[4.123,18.589],[5.573,19.987],[4.943,24.366],[2.513,25.136],[1.597,27.851],[-1.427,28.38],[1.04,30.747],[2.839,27.701],[6.417,25.566],[13.926,24.812],[26.198,18.792],[26.202,16.984],[31.593,9.086],[30.617,2.635],[31.656,0.696],[21.435,-2.517],[21.772,0.838],[18.264,1.071],[18.55,3.148],[16.315,3.675],[14.563,1.621],[16.27,-1.458],[14.546,-2.233],[13.936,-4.936],[13.034,-6.149],[10.623,-5.591],[10.826,-8.169],[7.416,-9.203],[12.387,-10.384],[13.571,-13.337],[11.158,-20.652],[6.262,-22.977],[-7.425,-21.056],[-7.692,-23.658],[-10.772,-23.476],[-11.346,-21.152],[-15.837,-19.267],[-18.133,-19.074],[-19.959,-21.398],[-28.752,-18.84],[-30.262,-14.695],[-26.901,-10.449],[-25.649,-5.415],[-29.862,-2.897],[-30.378,2.082],[-26.984,8.144],[-20.623,11.32],[-17.192,15.312],[-14.447,8.889],[-11.291,8.747],[-7.99,11.776],[-6.371,10.517],[-8.307,6.517],[-5.459,6.358],[-2.801,4.146],[-0.71,8.744]]]];
const LAD_EN = { 'Sevilla': 'Seville' };
let MUNI = null, MAREA = null;
// 8,132 municipalities (540 KB): fetched once the first screen is up, or straight away if someone searches
let muniP = null;
// areas alone (sorted) are enough for every count on the story screens, and arrive early
function loadAreas() { if (MAREA) return; fetch(ROOT + 'data/areas.json').then(r => r.json()).then(a => { if (!MAREA) { MAREA = a; lgKey = ''; req(); } }).catch(() => { }); }
function loadMuni() { if (!muniP) muniP = fetch(ROOT + 'data/muni.json').then(r => r.json()).then(d => { MUNI = d; MAREA = d.map(r => r[2]); MUNI.forEach(r => r.k = r[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()); req(); if (typeof fillPicks === 'function') fillPicks(); }).catch(() => { muniP = null; }); return muniP; }
const countSmaller = a => { if (!MAREA) return null; let lo = 0, hi = MAREA.length; while (lo < hi) { const m = (lo + hi) >> 1; if (MAREA[m] < a) lo = m + 1; else hi = m; } return lo; };
const SIMMS = [[2050, "Adds a Vatican City, with room to spare", "Suma un Vaticano, y le sobra sitio"], [2126, "Adds a whole Monaco", "Suma un Mónaco entero"], [2181, "Bigger than Fuengirola", "Más grande que Fuengirola"], [2247, "Bigger than Cádiz", "Más grande que Cádiz"], [2333, "Reaches the centre of La Línea", "Llega al centro de La Línea"], [2534, "Bigger than La Línea", "Más grande que La Línea"], [3027, "Bigger than Barcelona", "Más grande que Barcelona"], [3155, "Bigger than Seville", "Más grande que Sevilla"], [3693, "Bigger than Madrid", "Más grande que Madrid"], [3757, "Reaches Africa", "Llega a África"], [3903, "Reaches Morocco", "Llega a Marruecos"], [4087, "Bigger than every municipality in Spain", "Más grande que todos los municipios de España"], [6191, "Bigger than Spain", "Más grande que España"], [7297, "Bigger than Europe", "Más grande que Europa"], [7854, "Bigger than Asia", "Más grande que Asia"]];
let simYear = 7854;
const simToYear = v => Math.round(2026 + 5828 * Math.pow(v / 1000, 2)), yearToSim = y => Math.round(Math.sqrt(clamp((y - 2026) / 5828, 0, 1)) * 1000);

// approximate site of each project, same order as PROJECTS
const SITE = [[36.1332, -5.3578], [36.1515, -5.3572], [36.1458, -5.3562], [36.149, -5.3628], [36.1478, -5.3652], [36.1492, -5.3606], [36.1453, -5.3552], [36.1447, -5.3577], [36.1493, -5.3565], [36.1486, -5.3596], [36.1528, -5.3425], [36.142, -5.3578], [36.1392, -5.3572], [36.1445, -5.3597], [36.1488, -5.3405], [36.144, -5.3613], [36.1425, -5.3378], [36.1493, -5.3664], [36.1373, -5.3598]];
const FSITE = [[36.1466, -5.3628], [36.1362, -5.3612]];
// approved or planned, not built: drawn dashed
const PROPOSED = [[36.1466, -5.3628, 7, 'plans', null], [36.1362, -5.3612, 7, 'plans', null]];
const PITCH = 7140; // m², 105 × 68 m
// pitches gained since 1901. Official totals fix each period; dated projects decide when inside it the pitches land, the rest is spread evenly.
const SEGS = [[1901, 4.85622770688], [1960, 5.8], [1980.5, 6.010969], [2006, 6.4], [2026, 6.8]];
const r0 = r => r[6] || r[0];
function projBy(r, y) { const f = r[1] > r0(r) ? clamp((y - r0(r)) / (r[1] - r0(r)), 0, 1) : (y >= r0(r) ? 1 : 0); return r[4] * f / PITCH; }
function pitchesAt(y) {
  if (y <= 1901) return 0;
  let tot = 0;
  for (let k = 0; k < SEGS.length - 1; k++) {
    const [y0, a0] = SEGS[k], [y1, a1] = SEGS[k + 1], T = (a1 - a0) * 1e6 / PITCH;
    const inSeg = PROJECTS.filter(r => r[1] > y0 && r[1] <= y1);
    // a project that began before the segment only counts its share after y0
    const share = r => r[1] > r0(r) ? (r[1] - Math.max(r0(r), y0)) / (r[1] - r0(r)) : 1;
    const P = inSeg.reduce((t, r) => t + r[4] * share(r), 0) / PITCH, rest = T - P;
    if (y >= y1) { tot += T; continue; }
    tot += rest * (y - y0) / (y1 - y0) + inSeg.reduce((t, r) => t + projBy(r, y) - (r0(r) < y0 ? projBy(r, y0) : 0), 0);
    break;
  }
  return tot;
}
const DETOUR = [[-6.3, 35.9], [-9.8, 33.5], [-13.5, 28.5], [-17.6, 21.0], [-18.0, 14.7], [-14.5, 8.0], [-8.0, 4.0], [2.0, 2.0], [9.0, -4.0], [11.8, -17.0], [15.0, -28.5], [18.3, -35.0], [20.0, -35.3], [26.0, -34.5], [31.5, -30.5], [36.0, -24.5], [40.8, -15.0], [44.0, -6.0], [51.3, 2.0], [51.8, 11.5], [45.0, 12.0], [43.4, 12.6], [40.0, 16.5], [36.0, 23.5], [33.6, 27.6], [32.55, 29.9], [32.35, 31.3]];
const DIRECT = [[-6.3, 35.9], [-5.6, 35.95], [-5.0, 36.05], [-2.0, 36.4], [3.0, 37.6], [9.5, 37.6], [11.2, 37.2], [15.0, 35.5], [22.0, 34.2], [28.0, 32.7], [32.35, 31.3]];
// areas: English name, km², Spanish name
// Areas: Spanish municipalities IGN (Oct 2025); UK and Wales ONS SAM 2024; Andalucía IECA; Spain INE; continents CIA World Factbook 2023, area rankings
const AREAS = [['Tomares', 5.22, 'Tomares'], ['Benamocarra', 5.74, 'Benamocarra'], ['Fuengirola', 10.31, 'Fuengirola'], ['Cádiz', 12.3, 'Cádiz'], ['La Línea', 26.67, 'La Línea'], ['Algeciras', 87.96, 'Algeciras'], ['San Roque', 139.48, 'San Roque'], ['Wales', 20736.74, 'Gales'], ['Andalucía', 87597, 'Andalucía'], ['the UK', 242742.54, 'el Reino Unido'], ['Spain', 505990, 'España'], ['Australia', 7741220, 'Australia'], ['Europe', 9948000, 'Europa'], ['Antarctica', 14200000, 'la Antártida'], ['South America', 17819000, 'Sudamérica'], ['North America', 24473000, 'Norteamérica'], ['Africa', 30065000, 'África'], ['Asia', 44568500, 'Asia']];
const aName = r => lang === 'es' ? r[2] : r[0];
const yearFor = a => Math.ceil(2026 + Math.log(a / 6.8) / RATE);

// camera keys: year, radius in km that fits the short side, centre lon, lat
const CAM = [[1901, 3.3, -5.352, 36.131], [2026, 3.3, -5.352, 36.131], [2183, 4.0, -5.352, 36.134], [2333, 5.6, -5.355, 36.14], [2413, 6.4, -5.36, 36.14], [2968, 13, -5.385, 36.13], [3207, 19, -5.39, 36.135], [3757, 36, -5.38, 36.03], [3903, 45, -5.42, 35.985], [4583, 100, -5.5, 35.95], [5098, 215, -5.6, 35.95], [5317, 270, -5.3, 36.2], [6191, 1080, -4.6, 36.6], [6941, 2100, -3, 38], [7314, 3900, 0, 37], [7854, 7300, 6, 28]];
const LANE = [[-8.5, 36.0], [-7.0, 35.95], [-6.2, 35.93], [-5.75, 35.94], [-5.45, 35.965], [-5.25, 36.0], [-4.9, 36.07], [-4.2, 36.2], [-3.0, 36.3], [-1.5, 36.6]];

// ---------- helpers ----------
const $ = id => document.getElementById(id);
// number formatting: one Intl formatter per locale and option set, not a new one for every number (same output)
{ const C = new Map(), nl = Number.prototype.toLocaleString; if (typeof Intl === 'object') Number.prototype.toLocaleString = function (l, o) { const k = (l || '') + '|' + (o ? JSON.stringify(o) : ''); let f = C.get(k); if (!f) { try { f = new Intl.NumberFormat(l, o); } catch (e) { return nl.call(this, l, o); } C.set(k, f); } return f.format(this); }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ss = t => t * t * (3 - 2 * t);
const band = (v, a, b, c, d) => clamp((v - a) / (b - a), 0, 1) * clamp((d - v) / (d - c), 0, 1);
const fmtA = a => { const loc = lang === 'es' ? 'es-ES' : 'en-GB'; return a < 100 ? a.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : a < 1e6 ? Math.round(a).toLocaleString(loc) : (a / 1e6).toLocaleString(loc, { maximumFractionDigits: a < 1e7 ? 2 : 1 }) + (lang === 'es' ? ' millones' : ' million'); };
const QS = new URLSearchParams(location.search);
// reduced motion: the OS setting, or ?motion=reduce (?motion=full overrides the OS)
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduce = { get matches() { const m = QS.get('motion'); return m === 'reduce' ? true : m === 'full' ? false : reduceMQ.matches; } };
// one stable viewport height (the large viewport), so mobile toolbars showing and hiding never move the story
let VH = innerHeight;
const vhProbe = document.createElement('div'); vhProbe.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
document.documentElement.appendChild(vhProbe);
const measureVH = () => Math.max(vhProbe.offsetHeight || 0, innerHeight) || 700;
// scrollTo with behavior 'instant' throws in older Safari; this works everywhere
function jump(top) { const r = document.documentElement, b = r.style.scrollBehavior; r.style.scrollBehavior = 'auto'; scrollTo(0, Math.max(0, top)); r.style.scrollBehavior = b; }
// Facebook, Instagram and Messenger open links in their own in-app browser
const COARSE = matchMedia('(pointer: coarse)').matches;
function cueText() { $('cuet').textContent = t(COARSE ? 'cue_t' : 'cue'); }
const IAB = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger/i.test(navigator.userAgent);
document.documentElement.classList.toggle('iab', IAB);
// copy that still works where the async clipboard is blocked (older Safari, in-app browsers)
async function copyText(str) {
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(str); return true; } } catch (e) { }
  try {
    const ta = document.createElement('textarea'); ta.value = str; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, str.length);
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  } catch (e) { return false; }
}
function selectShareText() { const el = $('sh-text'); if (!el) return; const r = document.createRange(); r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
let theme = 'c';

// ---------- layout of scroll ----------
let pos = 0;
STOPS.forEach((s, i) => {
  if (i) {
    const p = STOPS[i - 1];
    let t = 0.75;
    if (p.k === 'model' && s.k === 'model') t = 0.8 + Math.min(1, Math.abs(s.y - p.y) / 700) * 0.9;
    if (s.tr) t = s.tr;
    s.t = t; pos += t;
  }
  s.a = pos; pos += s.hold || 1; s.b = pos;
});
const TOTAL = pos;

function stateAt(u) { // u in viewport heights
  u = clamp(u, 0, TOTAL);
  for (let i = 0; i < STOPS.length; i++) {
    const s = STOPS[i];
    if (u <= s.b) {
      if (u >= s.a || i === 0) return { i, j: i, f: 0, hp: clamp((u - s.a) / (s.b - s.a), 0, 1) };
      const f = (u - STOPS[i - 1].b) / (s.a - STOPS[i - 1].b);
      return { i: i - 1, j: i, f, hp: 0 };
    }
  }
  return { i: STOPS.length - 1, j: STOPS.length - 1, f: 0, hp: 1 };
}
function camAt(y) {
  let k = 0;
  while (k < CAM.length - 2 && y > CAM[k + 1][0]) k++;
  const a = CAM[k], b = CAM[k + 1];
  const t = ss(clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1));
  return { rf: Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * t), lon: a[2] + (b[2] - a[2]) * t, lat: a[3] + (b[3] - a[3]) * t };
}

// ---------- WebGL ----------
let cv = $('map');
let gl = QS.get('render') === '2d' ? null : cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: QS.get('render') !== 'gl' });
// no graphics chip (the map would be drawn in software, a fraction of a second per frame): the 2D map is smoother there
if (gl && QS.get('render') !== 'gl') {
  const dri = gl.getExtension('WEBGL_debug_renderer_info'), rn = dri ? String(gl.getParameter(dri.UNMASKED_RENDERER_WEBGL) || '') : '';
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(rn)) { const lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); gl = null; }
}
const VS = `#version 300 es
in vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes; uniform float uKmpp, uS, uHull, uYear, uRate, uDpr; uniform vec2 uC, uA, uOff, uSC, uSA; uniform float uDL;
uniform int uMode, uN; uniform vec3 uE[24];
uniform sampler2D T0,T1,T2,T3,T4,T5; uniform vec4 B0,B1,B2,B3,B4,B5;
const float R=6371.0088; const float D=0.017453292519943295;
vec4 tx(sampler2D t, vec4 b, vec2 d){
  vec2 uv=vec2((d.x-b.x)/(b.z-b.x),(b.w-d.y)/(b.w-b.y));
  vec2 e=min(uv,1.-uv); float w=smoothstep(0.,.025,e.x)*smoothstep(0.,.025,e.y);
  return vec4(texture(t,clamp(uv,0.,1.)).rgb,w);
}
float msin(float x){ if(abs(x)<.12){float x2=x*x; return x*(1.-x2/6.*(1.-x2/20.*(1.-x2/42.)));} return sin(x);}
float mcos(float x){ if(abs(x)<.12){float x2=x*x; return 1.-x2/2.*(1.-x2/12.*(1.-x2/30.));} return cos(x);}
float masin(float x){ if(abs(x)<.12){float x2=x*x; return x*(1.+x2*(1./6.+x2*(3./40.+x2*5./112.)));} return asin(clamp(x,-1.,1.));}
float matan(float y,float x){ if(x>0.&&abs(y)<.12*x){float t=y/x,t2=t*t; return t*(1.-t2*(1./3.-t2*(1./5.-t2/7.)));} return atan(y,x);}
float sdh(vec2 q, out float g){
  float s=-1e9; g=0.;
  for(int i=0;i<24;i++){ if(i>=uN) break; vec3 e=uE[i]; float t=dot(e.xy,q); g=max(g,t/e.z); s=max(s,t-uS*e.z);}
  return s;
}
void main(){
  vec2 p=(gl_FragCoord.xy-uRes*.5-uOff)*uKmpp;
  float rho=length(p);
  vec3 space = uMode==0? vec3(.055,.058,.066) : uMode==1? vec3(0.) : vec3(.043,.141,.341);
  if(rho>=R){ o=vec4(space,1.); return; }
  float limb=1.-smoothstep(R-2.*uKmpp,R,rho);
  // inverse orthographic, written to stay accurate on low-precision GPU trig
  float c=masin(rho/R), sc=msin(c), cc=mcos(c);
  float sphi=cc*uSC.x+(rho>0.?p.y*sc*uSC.y/rho:0.);
  float cphi=sqrt(max(0.,1.-sphi*sphi));
  float dphi=masin(sphi*uSC.y-cphi*uSC.x);
  float dlam=matan(p.x*sc, rho*uSC.y*cc-p.y*uSC.x*sc);
  vec2 ll=vec2(uC.x+dphi, uC.y+dlam);
  // LAEA about the fixed anchor
  float dl=uDL+dlam; float sdl=msin(dl), cdl=mcos(dl);
  float cz=uSA.x*sphi+uSA.y*cphi*cdl; float kk=sqrt(2./max(1.+cz,1e-6));
  vec2 q=R*kk*vec2(cphi*sdl, uSA.y*sphi-uSA.x*cphi*cdl);
  vec2 d=vec2(mod(ll.y/D+540.,360.)-180., ll.x/D);
  vec3 col=vec3(.03,.06,.1); vec4 s;
  s=tx(T5,B5,d); col=mix(col,s.rgb,s.a);
  s=tx(T4,B4,d); col=mix(col,s.rgb,s.a);
  s=tx(T3,B3,d); col=mix(col,s.rgb,s.a);
  s=tx(T2,B2,d); col=mix(col,s.rgb,s.a);
  s=tx(T1,B1,d); col=mix(col,s.rgb,s.a);
  s=tx(T0,B0,d); col=mix(col,s.rgb,s.a);
  // limb darkening at globe scale
  float mu=sqrt(max(0.,1.-rho*rho/(R*R)));
  col*=mix(1.,.35+.65*mu, smoothstep(800.,4000.,uKmpp*uRes.y));
  vec3 nat=col*.86;
  float lum=dot(col,vec3(.299,.587,.114));
  float g; float sd=sdh(q,g);
  float px=sd/uKmpp;                  // signed distance in device px
  float m=1.-smoothstep(-.8,.8,px);    // inside mask
  float yc=2026.+2.*log(max(g,1e-9))/uRate;
  vec3 th;
  if(uMode==0){
    vec3 grey=vec3(pow(lum,1.05))*.58+vec3(.01,.013,.018);
    vec3 inn=clamp(mix(vec3(lum),col,1.18)*1.04,0.,1.); inn=inn/(1.+.18*max(inn.r+inn.g-1.,0.));
    float g2; float sd2=sdh(q-vec2(.45,-.8)*uKmpp*10.*uDpr,g2);
    float sh=(1.-smoothstep(-14.*uDpr,5.*uDpr,sd2/uKmpp))*(1.-m);
    grey*=1.-.55*sh;
    th=mix(grey,inn,m);
    float ln=1.-smoothstep(.55*uDpr,1.5*uDpr,abs(px));
    th=mix(th,vec3(1.),ln*.95);
  } else if(uMode==1){
    vec3 dark=vec3(lum)*vec3(.22,.24,.34)+col*.05;
    vec3 inn=mix(vec3(lum)*vec3(.62,.68,1.),col,.4)*.95;
    th=mix(dark,inn,m);
    float v=yc/100.; float dv=fwidth(v);
    float rl=1.-smoothstep(.5*uDpr,1.4*uDpr,abs(fract(v+.5)-.5)/max(dv,1e-6));
    float major=step(abs(fract(yc/500.+.5)-.5)*500.,50.);
    float dens=1.-smoothstep(.06,.22,dv);
    vec3 rc=mix(vec3(.36,.48,1.),vec3(1.),smoothstep(uYear-700.,uYear,yc));
    th=mix(th,rc,rl*dens*m*(yc>2026.?1.:0.)*mix(.45,.95,major));
    float glow=exp(-max(px,0.)/(16.*uDpr))*(1.-m);
    th+=vec3(.25,.35,1.)*glow*.55;
    float ln=1.-smoothstep(.6*uDpr,1.6*uDpr,abs(px));
    th=mix(th,vec3(1.),ln);
  } else {
    float t=pow(clamp(lum*1.35,0.,1.),.8);
    vec3 cy=mix(vec3(.035,.13,.33),vec3(.86,.92,.98),t);
    float h=abs(fract((gl_FragCoord.x+gl_FragCoord.y)/(11.*uDpr))-.5)*11.*uDpr;
    float hl=1.-smoothstep(.6*uDpr,1.4*uDpr,h);
    vec3 inn=mix(cy*1.08+vec3(.03,.03,.05),vec3(.95,.97,1.),hl*.42);
    th=mix(cy,inn,m);
    float ln=1.-smoothstep(1.1*uDpr,2.1*uDpr,abs(px));
    th=mix(th,vec3(.91,.19,.16),ln);
  }
  vec3 fin=mix(nat,th,uHull);
  o=vec4(mix(space,fin,limb),1.);
}`;
function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
let prog, U = {};
const LAYERS = [['rock', [-5.385, 36.095, -5.31, 36.17]], ['bay', [-5.55, 36.03, -5.25, 36.27]], ['strait', [-6, 35.65, -4.8, 36.45]], ['iberia-maghreb', [-10, 31, 5, 45]], ['europe-africa', [-30, -36, 60, 72]], ['world', [-180, -90, 180, 90]]];
function initGL() {
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['uRes', 'uKmpp', 'uS', 'uHull', 'uYear', 'uRate', 'uDpr', 'uC', 'uA', 'uOff', 'uSC', 'uSA', 'uDL', 'uMode', 'uN', 'uE']) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1f(U.uRate, RATE);
  gl.uniform2f(U.uA, ANCHOR[0] * D2R, ANCHOR[1] * D2R); gl.uniform2f(U.uSA, Math.sin(ANCHOR[0] * D2R), Math.cos(ANCHOR[0] * D2R));
  gl.uniform1i(U.uN, EDGES.length);
  gl.uniform3fv(U.uE, new Float32Array(EDGES.flat()));
}
const TEXS = [];
function loadTex(i, img, bb) {
  if (TEXS[i]) gl.deleteTexture(TEXS[i]);
  const t = TEXS[i] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  gl.uniform1i(gl.getUniformLocation(prog, 'T' + i), i);
  gl.uniform4f(gl.getUniformLocation(prog, 'B' + i), ...bb);
}

// ---------- 2D fallback: the same map drawn on the CPU when WebGL 2 is missing or its context is lost ----------
let LIMG = [], L2 = [], c2 = null, r2Key = '', r2Scale = 0.5, low = null, lowX = null, lowD = null, r2Idle = 0, r2Sharp = false;
function start2d() {
  if (c2) return;
  if (gl === null && cv.getContext('2d') === null) { const n = document.createElement('canvas'); n.id = 'map'; n.setAttribute('aria-hidden', 'true'); cv.replaceWith(n); cv = n; }
  c2 = cv.getContext('2d');
  if (!c2) { const n = document.createElement('canvas'); n.id = 'map'; cv.replaceWith(n); cv = n; c2 = cv.getContext('2d'); }
  document.documentElement.classList.add('r2d');
  LIMG.forEach((im, k) => { if (im.complete && im.naturalWidth) add2dLayer(k, im); });
}
// layers are built a level at a time between frames; a sharper copy replaces the old one only when complete
const L2tok = [];
function add2dLayer(k, img, replace) {
  if (L2[k] && !replace) return;
  const tok = L2tok[k] = (L2tok[k] || 0) + 1;
  const lv = []; let w = img.naturalWidth, h = img.naturalHeight, src = img, n = 0, c = null, x = null, d = null, y = 0;
  const step = () => {
    if (L2tok[k] !== tok) return;
    if (c) {   // read the level back a strip at a time
      const t1 = performance.now();
      while (y < h && performance.now() - t1 < 8) { const sh = Math.min(h - y, Math.max(8, (65536 / w) | 0)); d.set(x.getImageData(0, y, w, sh).data, y * w * 4); y += sh; }
      if (y < h) { setTimeout(step, 0); return; }
      lv.push({ w, h, d }); src = c; w >>= 1; h >>= 1; n++; c = null;
      setTimeout(step, 0); return;
    }
    if (n < 5 && w >= 16) {
      c = document.createElement('canvas'); c.width = w; c.height = h;
      x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h);
      d = new Uint8ClampedArray(w * h * 4); y = 0;
      setTimeout(step, 0); return;
    }
    const b = LAYERS[k][1]; L2[k] = { b, lv, deg: (b[2] - b[0]) / lv[0].w };
    r2Key = ''; r2Bg = true; if (window.__ready) req();
  };
  step();
}
let r2Job = 0, r2Base = '', r2Hi = false, r2Bg = false;
function render2d(cam, kmpp, ox, oy, s, hull) {
  // a new image arriving (not a scroll) redraws straight at full sharpness, in slices, with the old picture left up meanwhile
  const sharp = r2Sharp || (r2Bg && r2Base !== ''), scale = sharp ? Math.min(dpr, 1.5) : r2Scale; r2Bg = false;
  const base = [cam.lat.toFixed(5), cam.lon.toFixed(5), kmpp.toPrecision(6), ox | 0, oy | 0, s.toPrecision(7), hull.toFixed(3), W, H, L2.filter(Boolean).length].join(), key = base + ',' + scale;
  if (key === r2Key) return;
  // same view, and its sharp version is being drawn or already on screen: nothing to redo
  if (!sharp && r2Key !== '' && base === r2Base && r2Hi) return;
  r2Base = base; r2Hi = sharp;
  r2Key = key;
  const job = ++r2Job; r2Sharp = false; clearTimeout(r2Idle);
  const t0 = performance.now();
  const lw = Math.max(64, Math.round(W * scale)), lh = Math.max(64, Math.round(H * scale));
  if (!low || low.width !== lw || low.height !== lh) { low = document.createElement('canvas'); low.width = lw; low.height = lh; lowX = low.getContext('2d'); lowD = lowX.createImageData(lw, lh); }
  const d = lowD.data, k = lw / W, sl0 = Math.sin(cam.lat * D2R), cl0 = Math.cos(cam.lat * D2R);
  const sA = Math.sin(ANCHOR[0] * D2R), cA = Math.cos(ANCHOR[0] * D2R), pixDeg = kmpp / k / 111.32;
  const limbK = clamp((kmpp * H - 800) / 3200, 0, 1), limbS = limbK * limbK * (3 - 2 * limbK);
  const lay = []; for (let n = L2.length - 1; n >= 0; n--) { const l = L2[n]; if (!l) continue; let m = 0; while (m < l.lv.length - 1 && l.deg * (2 << m) <= pixDeg) m++; lay.push([l.b, l.lv[m]]); }
  const E = EDGES, nE = E.length;
  const rows = (g0, g1) => {
  let i = g0 * lw * 4;
  for (let gy = g0; gy < g1; gy++) {
    const yk = (H / 2 - oy - (gy + 0.5) / k) * kmpp;
    for (let gx = 0; gx < lw; gx++, i += 4) {
      const xk = ((gx + 0.5) / k - W / 2 - ox) * kmpp, rho = Math.hypot(xk, yk);
      if (rho >= R) { d[i] = 11; d[i + 1] = 36; d[i + 2] = 87; d[i + 3] = 255; continue; }
      const c = Math.asin(rho / R), sc = Math.sin(c), cc = Math.cos(c);
      const sphi = cc * sl0 + (rho > 0 ? yk * sc * cl0 / rho : 0), cphi = Math.sqrt(Math.max(0, 1 - sphi * sphi));
      const dlam = Math.atan2(xk * sc, rho * cl0 * cc - yk * sl0 * sc);
      let lon = cam.lon + dlam / D2R; lon = ((lon + 540) % 360) - 180; const lat = Math.asin(sphi) / D2R;
      let r = 7.6, g = 15.3, bl = 25.5;
      for (const [b, v] of lay) {
        if (lon < b[0] || lon > b[2] || lat < b[1] || lat > b[3]) continue;
        const u = (lon - b[0]) / (b[2] - b[0]), w0 = (b[3] - lat) / (b[3] - b[1]);
        const wgt = Math.min(1, Math.min(u, 1 - u, w0, 1 - w0) / 0.025);
        const j = ((Math.min(v.h - 1, (w0 * v.h) | 0) * v.w) + Math.min(v.w - 1, (u * v.w) | 0)) * 4;
        r += (v.d[j] - r) * wgt; g += (v.d[j + 1] - g) * wgt; bl += (v.d[j + 2] - bl) * wgt;
      }
      const mu = Math.sqrt(Math.max(0, 1 - rho * rho / (R * R))), lf = 1 + ((0.35 + 0.65 * mu) - 1) * limbS;
      r *= lf; g *= lf; bl *= lf;
      let fr = r * 0.86, fg = g * 0.86, fb = bl * 0.86;
      if (hull > 0) {
        const lum = (0.299 * r + 0.587 * g + 0.114 * bl) / 255, tt = Math.pow(Math.min(1, lum * 1.35), 0.8);
        let tr = 0.035 + (0.86 - 0.035) * tt, tg = 0.13 + (0.92 - 0.13) * tt, tb = 0.33 + (0.98 - 0.33) * tt;
        const dl = dlam + (cam.lon - ANCHOR[1]) * D2R, sdl = Math.sin(dl), cdl = Math.cos(dl);
        const cz = sA * sphi + cA * cphi * cdl, kk = Math.sqrt(2 / Math.max(1 + cz, 1e-6));
        const qx = R * kk * cphi * sdl, qy = R * kk * (cA * sphi - sA * cphi * cdl);
        let inside = true; for (let n = 0; n < nE; n++) { const e = E[n]; if (e[0] * qx + e[1] * qy > s * e[2]) { inside = false; break; } }
        if (inside) { tr = tr * 1.08 + 0.03; tg = tg * 1.08 + 0.03; tb = tb * 1.08 + 0.05; }
        fr += (tr * 255 - fr) * hull; fg += (tg * 255 - fg) * hull; fb += (tb * 255 - fb) * hull;
      }
      d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255;
    }
  }
  };
  const finish = () => {
  lowX.putImageData(lowD, 0, 0);
  c2.setTransform(1, 0, 0, 1, 0, 0); c2.imageSmoothingEnabled = true; c2.imageSmoothingQuality = 'high';
  c2.drawImage(low, 0, 0, cv.width, cv.height);
  if (sharp) return;
  const dt = performance.now() - t0;
  r2Scale = clamp(dt > 28 ? r2Scale * 0.8 : dt < 10 ? r2Scale * 1.15 : r2Scale, 0.2, 0.6);
  // once scrolling stops, draw it again sharper
  if (scale < Math.min(dpr, 1.5)) r2Idle = setTimeout(() => { r2Sharp = true; r2Key = ''; frame(); }, 220);
  };
  if (!sharp) { rows(0, lh); finish(); return; }
  // the sharp version is drawn in short slices so the page never stalls; the quick one stays on screen meanwhile
  let gy = 0;
  const step = () => {
    if (job !== r2Job) return;
    const t1 = performance.now();
    while (gy < lh && performance.now() - t1 < 8) { const g1 = Math.min(lh, gy + 4); rows(gy, g1); gy = g1; }
    if (gy < lh) setTimeout(step, 0); else finish();
  };
  step();
}
function invLaea(x, y) {
  const sA = Math.sin(ANCHOR[0] * D2R), cA = Math.cos(ANCHOR[0] * D2R), rho = Math.hypot(x, y);
  if (rho < 1e-9) return [ANCHOR[0], ANCHOR[1]];
  const c = 2 * Math.asin(Math.min(1, rho / (2 * R))), sc = Math.sin(c), cc = Math.cos(c);
  return [Math.asin(cc * sA + y * sc * cA / rho) / D2R, ANCHOR[1] + Math.atan2(x * sc, rho * cA * cc - y * sA * sc) / D2R];
}
function hull2d(proj, s, a) {
  const P = new Path2D(); let on = false;
  for (let n = 0; n < HULL.length; n++) {
    const p = HULL[n], q = HULL[(n + 1) % HULL.length];
    for (let t = 0; t < 16; t++) {
      const [la, lo] = invLaea((p[0] + (q[0] - p[0]) * t / 16) * s, (p[1] + (q[1] - p[1]) * t / 16) * s), [x, y, cc] = proj(la, lo);
      if (cc < 0) { on = false; continue; }
      on ? P.lineTo(x, y) : P.moveTo(x, y); on = true;
    }
  }
  P.closePath();
  fc.save(); fc.globalAlpha = a; fc.clip(P);
  const L = new Path2D(); for (let x = -H; x < W + H; x += 11) { L.moveTo(x, 0); L.lineTo(x + H, H); }
  fc.strokeStyle = 'rgba(242,246,252,.42)'; fc.lineWidth = 1; fc.stroke(L); fc.restore();
  fc.save(); fc.globalAlpha = a; fc.strokeStyle = '#e8312a'; fc.lineWidth = 2; fc.lineJoin = 'round'; fc.stroke(P); fc.restore();
}

// ---------- DOM refs ----------
const fx = $('fx'), fc = fx.getContext('2d');
const lab = $('labels');
PLACES.forEach(p => { const e = document.createElement('div'); e.className = 'pl' + (p.c ? ' ' + p.c : ''); e.innerHTML = '<i></i><span></span><b></b>'; e.children[1].textContent = p.n; lab.appendChild(e); p.el = e; });
const gib = document.createElement('div'); gib.className = 'pl'; gib.innerHTML = '<i></i><span></span>'; lab.appendChild(gib);
const laneLbl = document.createElement('div'); laneLbl.className = 'pl sea'; lab.appendChild(laneLbl);
const arch = $('arch');
STOPS.filter(s => s.img).forEach(s => { const f = document.createElement('figure'); f.innerHTML = `<span class="ph"><img data-src="${ROOT}img/${s.img}" alt="" decoding="async"></span><figcaption></figcaption>`;  arch.appendChild(f); s.fig = f; });
const pitchEls = $('pitches'); const PT = []; for (let i = 0; i < 952; i++) { const d = document.createElement('i'); d.className = 'pt' + (i < 680 ? ' base' : ''); pitchEls.appendChild(d); PT.push(d); }
const track = $('track');
STOPS.forEach((s, i) => { if (s.k === 'hook') return; const t = document.createElement('i'); t.className = 'tk'; t.style.left = (s.a / TOTAL * 100) + '%'; track.appendChild(t); s.tk = t; });
// timeline sections: real history, today, the hypothetical future (dashed), the simulator
const SECS = [['sec_hist', 'hook'], ['sec_today', 'plans'], ['sec_future', 'turn'], ['sec_sim', 'sim']].map(([k, id]) => ({ k, st: STOPS.find(x => x.id === id) }));
{ const fu = document.createElement('i'); fu.id = 'futl'; fu.style.left = (SECS[2].st.a / TOTAL * 100) + '%'; track.appendChild(fu);
  SECS.forEach((c, i) => { if (i) { const d = document.createElement('i'); d.className = 'sd'; d.style.left = (c.st.a / TOTAL * 100) + '%'; track.appendChild(d); }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sec'; if (i === SECS.length - 1) b.classList.add('last'); else b.style.left = (c.st.a / TOTAL * 100) + '%';
    b.addEventListener('click', () => jump(i ? (c.st.a + 0.05) * VH : 0)); $('secs').appendChild(b); c.b = b; }); }
function secLabels() { SECS.forEach(c => { c.b.textContent = t(c.k); c.b.setAttribute('aria-label', t('sec_go')(t(c.k))); }); placeSecs(); }
function placeSecs() {
  const sc = $('secs'), Wt = sc.clientWidth; if (!Wt) return;
  sc.classList.remove('narrow');
  const G = 10, need = () => SECS.reduce((n, c) => n + c.b.offsetWidth + G, -G);
  if (need() > Wt) sc.classList.add('narrow');
  const xs = SECS.map((c, i) => { const a = c.st.a / TOTAL, b = i < SECS.length - 1 ? SECS[i + 1].st.a / TOTAL : 1, w = c.b.offsetWidth; return { w, x: i === 0 ? 0 : i === SECS.length - 1 ? Wt - w : clamp(((a + b) / 2) * Wt - w / 2, 0, Wt - w) }; });
  for (let i = 1; i < xs.length; i++) xs[i].x = Math.max(xs[i].x, xs[i - 1].x + xs[i - 1].w + G);
  xs[xs.length - 1].x = Math.min(xs[xs.length - 1].x, Wt - xs[xs.length - 1].w);
  for (let i = xs.length - 2; i >= 0; i--) xs[i].x = Math.min(xs[i].x, xs[i + 1].x - xs[i].w - G);
  SECS.forEach((c, i) => { c.b.style.left = Math.max(0, xs[i].x) + 'px'; c.b.style.right = 'auto'; });
}

let W = 0, H = 0, dpr = 1, last = null, cur = null;
function size() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const u0 = scrollY / VH, nv = measureVH(), moved = Math.abs(nv - VH) > 1 && window.__ready;
  VH = nv;
  W = cv.clientWidth; H = cv.clientHeight;
  const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = fx.width = cw; cv.height = fx.height = ch; r2Key = ''; }
  $('spacer').style.height = (TOTAL + 1) * VH + 'px';
  // an open consent strip on phones and tablets sits under the dock, so everything above it moves up by its height
  const ckh = document.body.classList.contains('ckopen') && innerWidth < 900 ? $('consent').offsetHeight - ($('ck-info').hidden ? 0 : $('ck-info').offsetHeight + 6) : 0;
  document.documentElement.style.setProperty('--ckh', ckh + 'px');
  document.documentElement.style.setProperty('--dockh', ($('dock').offsetHeight + ckh) + 'px');
  if (typeof placeSecs === 'function') placeSecs();
  if (moved) jump(u0 * VH);
  last = null; frame();
}

// ---------- pitches on the map ----------
const PW = 0.105, PH = 0.068, PG = 0.014; // km
function blockOf(n) { const cols = Math.max(1, Math.round(Math.sqrt(n * 1.5))), rows = Math.ceil(n / cols), out = []; for (let k = 0; k < n; k++) { const c = k % cols, r = Math.floor(k / cols); out.push([(c - (cols - 1) / 2) * (PW + PG), ((rows - 1) / 2 - r) * (PH + PG)]); } return out; }
const SITEOF = {}; STOPS.forEach(st => (st.site || []).forEach(k => SITEOF[k] = st));
const stopById = id => STOPS.find(st => st.id === id);
function drawPitches(S, proj, kmpp, vis) {
  const one = (lat, lon, dx, dy, sc, col, fill, dash) => {
    const kx = 1 / (111.32 * Math.cos(lat * D2R)), ky = 1 / 111.32, w = PW * sc / 2, h = PH * sc / 2;
    const c = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, b]) => proj(lat + (dy + b) * ky, lon + (dx + a) * kx));
    const m1 = proj(lat + (dy - h) * ky, lon + dx * kx), m2 = proj(lat + (dy + h) * ky, lon + dx * kx);
    fc.beginPath(); c.forEach((q, i) => i ? fc.lineTo(q[0], q[1]) : fc.moveTo(q[0], q[1])); fc.closePath();
    fc.setLineDash(dash ? [3, 3] : []);
    if (fill) { fc.fillStyle = fill; fc.fill(); }
    fc.strokeStyle = col; fc.stroke();
    if (!dash) { fc.beginPath(); fc.moveTo(m1[0], m1[1]); fc.lineTo(m2[0], m2[1]); fc.stroke(); }
  };
  fc.save(); fc.globalAlpha = vis; fc.lineWidth = 1.2;
  const big = PW / kmpp > 5;
  PROJECTS.forEach((r, k) => {
    const st = SITEOF[k]; if (!st) return;
    const p = clamp((S.u - (st.a - 0.35)) / 0.9, 0, 1); if (p <= 0) return;
    const live = S.u < st.b + 0.15, [lat, lon] = SITE[k];
    if (!r[4]) { // size unknown: a ring, no pitches
      const [x, y] = proj(lat, lon); fc.strokeStyle = live ? '#e8312a' : 'rgba(242,246,252,.9)'; fc.lineWidth = live ? 2.5 : 1.5;
      fc.beginPath(); fc.arc(x, y, live ? 10 + 6 * Math.sin(p * Math.PI) : 4, 0, Math.PI * 2); fc.stroke(); fc.lineWidth = 1.2; return;
    }
    const n = Math.max(1, Math.round(r[4] / PITCH)), b = blockOf(n), shown = n * p;
    b.forEach(([dx, dy], i) => {
      const f = clamp(shown - i, 0, 1); if (f <= 0) return;
      const sc = live ? 0.4 + 0.6 * ss(f) : 1;
      if (!big) { const [x, y] = proj(lat + dy / 111.32, lon + dx / (111.32 * Math.cos(lat * D2R))); fc.fillStyle = live ? '#e8312a' : '#f2f6fc'; fc.fillRect(x - 1.5, y - 1, 3, 2); return; }
      one(lat, lon, dx, dy, sc, live ? '#ffffff' : 'rgba(242,246,252,.95)', live ? 'rgba(232,49,42,.85)' : 'rgba(242,246,252,.28)');
    });
  });
  if (big) PROPOSED.forEach(([la, lo, n, from, until]) => {
    const f = stopById(from), u = until && stopById(until);
    let p = clamp((S.u - (f.a - 0.35)) / 0.9, 0, 1); if (u) p = Math.min(p, clamp((u.a - 0.2 - S.u) / 0.5, 0, 1)); if (p <= 0) return;
    blockOf(n).forEach(([dx, dy], i) => { if (n * p - i > 0) one(la, lo, dx, dy, 1, '#e8312a', 'rgba(232,49,42,.18)', true); });
  });
  fc.restore();
}

// ---------- league table ----------
const loc = () => lang === 'es' ? 'es-ES' : 'en-GB';
const ladName = r => lang === 'es' ? r[0] : (LAD_EN[r[0]] || r[0]);
let lgKey = '';
function drawRing(ctx, ring, cx, cy, sc) { ctx.beginPath(); ring.forEach(([x, y], i) => { const X = cx + x * sc, Y = cy - y * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); }
const gibRing = y => { const k = SCALE(y); return HULL.map(([x, yy]) => [x * k, yy * k]); };
function placeLabels(lay, a, b, W0) {
  if (!lay || !a || !b) return;
  const g0 = Math.max(0, lay.g[0]), t0 = lay.t[0];
  a.style.left = g0 + 'px'; a.style.maxWidth = 'none'; a.style.whiteSpace = 'nowrap'; a.style.top = '0';
  const aw = a.scrollWidth, end = g0 + aw + 10;
  let bx, top = '0';
  if (end <= t0) bx = t0; else if (W0 - end >= 70) bx = end; else { bx = Math.min(t0, W0 - 70); top = '1.3em'; }
  b.style.left = bx + 'px'; b.style.top = top; b.style.maxWidth = Math.max(70, W0 - bx) + 'px';
}
function silhouettes(cv2, y, ring, nameB) {
  const r = cv2.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return;
  if (cv2.width !== Math.round(r.width * d)) { cv2.width = Math.round(r.width * d); cv2.height = Math.round(r.height * d); }
  const c = cv2.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
  return silDraw(c, r.width, r.height, y, ring);
}
function silDraw(c, Wd, Hd, y, ring) {
  const g = gibRing(y), ext = q => { const xs = q.map(p => p[0]), ys = q.map(p => p[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
  const eg = ext(g), et = ring ? ext(ring) : [0, 0, 0, 0];
  const wG = eg[1] - eg[0], hG = eg[3] - eg[2], wT = et[1] - et[0], hT = et[3] - et[2], gap = Math.max(8, Wd * 0.03);
  const sc = Math.min((Wd - 8 - gap) / (wG + wT + 0.0001), (Hd - 6) / Math.max(hG, hT, 0.0001));
  const base = Hd - 3, x0 = Math.max(4, (Wd - (wG + wT) * sc - gap) / 2);
  c.lineWidth = Math.max(1.5, Wd / 240);
  drawRing(c, g, x0 - eg[0] * sc, base + eg[2] * sc, sc); c.fillStyle = 'rgba(232,49,42,.85)'; c.fill(); c.strokeStyle = '#e8312a'; c.stroke();
  const tx = x0 + wG * sc + gap;
  if (ring) { drawRing(c, ring, tx - et[0] * sc, base + et[2] * sc, sc); c.fillStyle = 'rgba(242,246,252,.14)'; c.fill(); c.strokeStyle = '#f2f6fc'; c.stroke(); }
  return { g: [x0, x0 + wG * sc], t: [tx, tx + wT * sc] };
}
function drawLeague(y) {
  const a = AREA(y), n = countSmaller(a);
  $('lgc').textContent = n == null ? '…' : n.toLocaleString(loc());
  let k = LADDER.findIndex(r => r[1] > a); if (k < 0) k = LADDER.length;
  const key = k + lang;
  if (key !== lgKey) {
    lgKey = key;
    const row = (r, cls) => `<li class="${cls}"><b>${ladName(r)}</b><i>${r[1].toLocaleString(loc(), { maximumFractionDigits: 2 })} km²${cls.startsWith('next') && r[2] ? ' · ' + r[2] : ''}</i></li>`;
    let h = '';
    for (let q = Math.min(k + 1, LADDER.length - 1); q >= k && q < LADDER.length; q--) h += row(LADDER[q], q > k ? 'next far' : 'next');
    h += `<li class="me"><b>Gibraltar</b><i id="lgme"></i></li>`;
    for (let q = k - 1; q >= Math.max(0, k - 2); q--) h += row(LADDER[q], q < k - 1 ? 'gone far' : 'gone');
    $('lgl').innerHTML = h;
  }
  const me = $('lgme'); if (me) me.textContent = fmtA(a) + ' km²';
  const tgt = LADDER[Math.min(k, LADDER.length - 1)];
  $('lgs2').textContent = ladName(tgt);
  placeLabels(silhouettes($('lgs'), y, tgt[3]), $('lgs1'), $('lgs2'), $('lgs').clientWidth);
}

// panels at the bottom of the screen never sit on top of the headline: drop rows first, then scale down
// map screens: the outline on the map is the point, so the table shrinks to its headline number and stays clear of it
const MAPCLEAR = new Set(['linea']);
function fitPanels(cS) {
  const clear = !!(cS && MAPCLEAR.has(cS.id));
  const hd = $('head'), hb = hd.offsetTop + hd.offsetHeight + 8, hr = hd.offsetLeft + hd.offsetWidth;
  const ill = !$('illus').hidden ? $('illus').offsetHeight + 8 : 0;
  // on phones the panels sit right on top of the timeline (and the projection note when it shows)
  const tb = W < 600 ? Math.round(innerHeight - $('secs').getBoundingClientRect().top + 4 + ill) + 'px' : '';
  const dockTop = innerHeight - $('dock').offsetHeight;
  let nosrc = false;
  for (const el of [$('evid'), $('league'), $('simp'), $('cmpcta')]) {
    const shown = el.id === 'cmpcta' ? !el.hidden : el.id === 'simp' ? document.body.classList.contains('sim') : +el.style.opacity > 0.01;
    if (!shown) continue;
    el.classList.remove('compact', 'tight', 'min');
    // desktop: straight under the headline, in the narrative column, if it fits above the timeline
    if (el.id === 'league') el.classList.toggle('min', clear);
    if (clear && el.id === 'league' && W >= 900) {
      el.classList.add('deskcol'); el.style.transformOrigin = ''; el.style.transform = '';
      el.style.top = Math.round(hb + 16) + 'px'; el.style.left = hd.offsetLeft + 'px'; el.style.width = Math.min(440, Math.max(360, hd.offsetWidth)) + 'px';
      continue;
    }
    if (W >= 900 && el.id !== 'evid') {
      el.classList.add('deskcol'); el.style.top = Math.round(hb + 16) + 'px'; el.style.left = hd.offsetLeft + 'px'; el.style.width = Math.max(480, hd.offsetWidth) + 'px';
      let fits = hb + 16 + el.offsetHeight <= dockTop - 12 - ill;
      for (const c of ['compact', 'tight']) { if (fits || el.id !== 'league') break; el.classList.add(c); fits = hb + 16 + el.offsetHeight <= dockTop - 12 - ill; }
      const room = dockTop - 12 - ill - (hb + 16);
      if (fits) { el.style.transform = ''; continue; }
      if (room / el.offsetHeight >= 0.85) { el.style.transformOrigin = '0 0'; el.style.transform = `scale(${(room / el.offsetHeight).toFixed(3)})`; continue; }
      // not enough height under the headline: sit beside it instead, level with the eyebrow
      el.classList.remove('compact', 'tight');
      const eb = $('eb'), top = Math.round(eb && eb.offsetHeight ? eb.getBoundingClientRect().top : hd.offsetTop), x = Math.round(hr + 48), w = Math.min(620, W - x - 32);
      if (w >= 440) {
        el.style.left = x + 'px'; el.style.width = w + 'px'; el.style.top = top + 'px';
        if (top + el.offsetHeight <= dockTop - 12 - ill) { el.style.transform = ''; continue; }
      }
      el.classList.remove('deskcol', 'compact', 'tight'); el.style.transformOrigin = ''; el.style.top = el.style.left = el.style.width = '';
    }
    if (el.id === 'simp' || el.id === 'cmpcta') { if (W < 600) el.style.bottom = tb; continue; }
    el.classList.remove('compact', 'tight'); if (!clear || el.id !== 'league') el.classList.remove('min'); el.style.bottom = tb;
    if (el.offsetLeft >= hr) { el.style.transform = ''; continue; }   // side by side, nothing to fit
    for (const c of ['compact', 'tight', 'min']) { if (el.offsetTop >= hb) break; if (c === 'min' && el.id !== 'league') break; el.classList.add(c); }
    nosrc = nosrc || (W < 600 && el.offsetTop < hb);
    const k = el.offsetTop < hb ? clamp((el.offsetTop + el.offsetHeight - hb) / el.offsetHeight, 0.88, 1) : 1;
    el.style.transform = k < 1 ? `scale(${k.toFixed(3)})` : '';
  }
  document.body.classList.toggle('nosrc', nosrc);
}

// ---------- a football pitch rising from the sea, every 5½ months ----------
let seaOn = false, seaT0 = 0;
function seaLoop(now) {
  const el = $('sea'); if (+el.style.opacity < 0.01 && cur && !(cur.A.sea || cur.B.sea)) { seaOn = false; return; }
  const d = devicePixelRatio || 1, w = innerWidth, h = innerHeight;
  if (el.width !== Math.round(w * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); }
  const c = el.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
  const tt = reduce.matches ? 1.6 : (now - seaT0) / 1000, P = 2.6, cyc = Math.floor(tt / P), ph = (tt % P) / P;
  c.fillStyle = '#0b2457'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(242,246,252,.09)'; c.lineWidth = 1.2;
  for (let yy = 10; yy < h; yy += 20) { c.beginPath(); for (let x = 0; x <= w; x += 12) { const v = yy + Math.sin(x * 0.025 + tt * 1.6 + yy * 0.3) * 3.5; x ? c.lineTo(x, v) : c.moveTo(x, v); } c.stroke(); }
  const pw = Math.min(w * 0.8, 560), phh = pw * 68 / 105, cx = w >= 900 ? w * 0.66 : w / 2, cy = w >= 900 ? h * 0.52 : h * 0.58;
  const r = ss(clamp(ph / 0.5, 0, 1)), scl = 0.86 + 0.14 * r;
  // ripples
  for (let i = 0; i < 3; i++) { const q = (ph + i / 3) % 1, rr = 0.5 + q * 0.6; c.strokeStyle = `rgba(242,246,252,${0.35 * (1 - q) * (1 - r * 0.4)})`; c.lineWidth = 2; c.strokeRect(cx - pw * rr / 2 * 1.3, cy - phh * rr / 2 * 1.3, pw * rr * 1.3, phh * rr * 1.3); }
  c.save(); c.translate(cx, cy); c.scale(scl, scl);
  const W2 = pw / 2, H2 = phh / 2, m = pw / 105;
  for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#2f7d43' : '#38904d'; c.fillRect(-W2 + i * pw / 10, -H2, pw / 10 + 0.5, phh); }
  c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1.5, m * 0.5);
  c.strokeRect(-W2, -H2, pw, phh); c.beginPath(); c.moveTo(0, -H2); c.lineTo(0, H2); c.stroke();
  c.beginPath(); c.arc(0, 0, 9.15 * m, 0, Math.PI * 2); c.stroke();
  for (const sgn of [-1, 1]) { c.strokeRect(sgn > 0 ? W2 - 16.5 * m : -W2, -20.15 * m, 16.5 * m, 40.3 * m); c.strokeRect(sgn > 0 ? W2 - 5.5 * m : -W2, -9.15 * m, 5.5 * m, 18.3 * m); c.beginPath(); c.arc(sgn * (W2 - 11 * m), 0, 1.2, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); }
  // the sea drains off it
  c.fillStyle = `rgba(11,36,87,${(1 - r) * 0.95})`; c.fillRect(-W2 - 2, -H2 - 2, pw + 4, phh + 4);
  c.strokeStyle = `rgba(255,255,255,${(1 - r) * 0.9})`; c.lineWidth = 3; c.strokeRect(-W2 - 3, -H2 - 3, pw + 6, phh + 6);
  c.restore();
  // 5½ months, then another one
  const by = cy + phh / 2 + 34, bx = cx - pw / 2;
  c.fillStyle = 'rgba(242,246,252,.18)'; c.fillRect(bx, by, pw, 4); c.fillStyle = '#e8312a'; c.fillRect(bx, by, pw * ph, 4);
  c.font = '600 14px "IBM Plex Sans Condensed",sans-serif'; c.fillStyle = 'rgba(242,246,252,.85)'; c.textAlign = 'left'; c.fillText('0', bx, by + 22); c.textAlign = 'right'; c.fillText(t('months'), bx + pw, by + 22);
  c.textAlign = 'left';
  const sm = 18, row = Math.min(cyc, 40); c.strokeStyle = 'rgba(242,246,252,.7)'; c.lineWidth = 1;
  for (let i = 0; i < row; i++) { const x = bx + (i % 16) * (sm + 4), y2 = by + 40 + Math.floor(i / 16) * 16; c.fillStyle = '#2f7d43'; c.fillRect(x, y2, sm, sm * 0.65); c.strokeRect(x, y2, sm, sm * 0.65); }
  if (cur && (cur.A.sea || cur.B.sea)) requestAnimationFrame(seaLoop); else seaOn = false;
}

// ---------- simulator ----------
function simMilestone(y) { let last = null, next = null; for (const m of SIMMS) { if (m[0] <= y) last = m; else if (!next) next = m; } return [last, next]; }
function simPanel() {
  const y = simYear, a = AREA(y), n = countSmaller(a);
  $('simy').textContent = y; $('sima').textContent = fmtA(a); $('simp2').textContent = Math.round(a * 1e6 / PITCH).toLocaleString(loc());
  $('simm').textContent = n == null ? '…' : n.toLocaleString(loc());
  const [l, nx] = simMilestone(y), nm = m => lang === 'es' ? m[2] : m[1];
  $('simms').innerHTML = (l ? '✓ ' + nm(l) + ` <span style="color:var(--dim)">(${l[0]})</span>` : '') + (nx ? `${l ? '<br>' : ''}<span style="color:var(--dim)">${t('sim_next')}: ${nm(nx)} (${nx[0]})</span>` : '');
}
const trackYear = debounce(y => logEvent('simulator_use', { action: 'year', year: y }), 1500);
$('simr').addEventListener('input', ev => { trackYear(simToYear(+ev.target.value)); simYear = simToYear(+ev.target.value); history.replaceState(null, '', '#' + (lang === 'es' ? 'es-' : '') + 'sim-' + simYear); req(); });
let hit = null;
const norm = q => q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const findMuni = q => { const out = []; for (const r of MUNI) { const k = r.k, sc = k === q ? 0 : k.startsWith(q) ? 1 : k.split(/[\s\-\/']+/).some(w => w.startsWith(q)) ? 2 : k.includes(q) ? 3 : -1; if (sc >= 0) out.push([sc, -(r[5] || 0), r]); } out.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return out.slice(0, 6).map(x => x[2]); };
$('simq').addEventListener('input', ev => {
  trackSearch('simulator', ev.target.value);
  const q = norm(ev.target.value), ul = $('simres'); ul.innerHTML = '';
  if (!MUNI || q.length < 2) return;
  const res = findMuni(q);
  ul.innerHTML = res.length ? res.map((r, i) => `<li role="option" data-i="${MUNI.indexOf(r)}">${esc(r[0])}<span>${esc(r[1])} · ${r[2].toLocaleString(loc())} km²</span></li>`).join('') : `<li>${t('sim_none')}</li>`;
});
$('simres').addEventListener('click', async ev => {
  const li = ev.target.closest('li[data-i]'); if (!li) return;
  const r = MUNI[+li.dataset.i]; $('simres').innerHTML = ''; $('simq').value = r[0];
  const y = yearFor(r[2]); hit = { r, y }; logEvent('simulator_use', { action: 'town', town_code: r[3], town: r[0], year: r[2] <= 6.8 ? 2026 : y });
  $('simht').innerHTML = r[2] <= 6.8 ? t('sim_already')(esc(r[0]), r[2].toLocaleString(loc())) : t('sim_will')(esc(r[0]), r[2].toLocaleString(loc()), y);
  $('simhit').hidden = false; $('simgo').hidden = r[2] <= 6.8;
  try { const g = await (await fetch(ROOT + 'data/geo/' + r[4] + '.json')).json(); silhouettes($('simc'), y, g[r[3]]); } catch (e) { silhouettes($('simc'), y, null); }
});
$('simgo').addEventListener('click', () => { if (!hit) return; logEvent('simulator_use', { action: 'go_to_year', year: hit.y }); simYear = hit.y; $('simr').value = yearToSim(hit.y); history.replaceState(null, '', '#' + (lang === 'es' ? 'es-' : '') + 'sim-' + simYear); req(); });
$('simshare').addEventListener('click', () => openSheet(STOPS.find(s2 => s2.sim)));

// ---------- compare Gibraltar with any municipality: a dedicated panel ----------
const slugify = q => norm(q).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let SLUGS = null;
function townSlug(r) { if (!SLUGS) { SLUGS = {}; for (const x of MUNI) { const b = slugify(x[0]); SLUGS[b] = (SLUGS[b] || 0) + 1; } } const b = slugify(r[0]); return SLUGS[b] > 1 ? b + '-' + slugify(r[1]) : b; }
const GEOF = {};
const geoFile = k => { const f = GEOF[k] || (GEOF[k] = {}); if (!f.p) f.p = fetch(ROOT + 'data/geo/' + k + '.json').then(r => r.json()).then(d => (f.d = d)).catch(() => { f.p = null; return null; }); return f.p; };
let cmpHit = null, cmpOpen = false, cmpOpener = null, cmpAct = -1, cmpRes = [], cmpQ = '';
function townMoment(r) {
  const n = r[0], a = r[2].toLocaleString(loc()), yes = r[2] <= 6.8, y = yes ? 2026 : yearFor(r[2]), sl = townSlug(r);
  return { id: 'town-' + r[3], town: r, ty: y, k: yes ? 'arch' : 'model', y, card: yes ? t('cmp_c_yes')(n) : t('cmp_c_not')(n), share: yes ? t('cmp_sh_yes')(n) : t('cmp_sh_not')(n, y), slug: 'your-town/' + sl, slugEs: 'es/tu-pueblo/' + sl, geo: null };
}
const PICKS = ['11022', '28079', '08019', '46169', '11012', '29054'];
const byCode = c => MUNI && MUNI.find(r => r[3] === c);
function fillPicks() {
  if (!MUNI) return;
  const html = PICKS.map(c => { const r = byCode(c); return r ? `<button type="button" data-c="${c}">${esc(r[0])}</button>` : ''; }).join('');
  document.querySelectorAll('#cmppk .pk, #cmpcta .pk').forEach(el => el.innerHTML = html);
}
document.addEventListener('click', ev => { const b = ev.target.closest('.pk button[data-c]'); if (!b) return; const r = byCode(b.dataset.c); if (!r) return; if (!cmpOpen) cmpShow(true, b); cmpPick(r, 'suggestion'); });
function hlName(name, q) { const n = norm(name), i = n.indexOf(q); return i < 0 || !q ? esc(name) : esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + q.length)) + '</mark>' + esc(name.slice(i + q.length)); }
function cmpStatus(x) { $('cmpst').textContent = x; }
function cmpRender() {
  const ul = $('cmpres'), q = norm(cmpQ);
  ul.innerHTML = cmpRes.map((r, i) => { const yes = r[2] <= 6.8; return `<li id="cmpo${i}" role="option" aria-selected="${i === cmpAct}" data-i="${i}"><span class="nm">${hlName(r[0], q)}</span><span class="mt">${esc(r[1])} · ${r[2].toLocaleString(loc())} km²</span><span class="vd ${yes ? 'y' : 'n'}">${yes ? t('cmp_r_yes') : t('cmp_r_in')(yearFor(r[2]))}</span></li>`; }).join('');
  const inp = $('cmpq'); inp.setAttribute('aria-expanded', cmpRes.length ? 'true' : 'false');
  if (cmpAct >= 0) { inp.setAttribute('aria-activedescendant', 'cmpo' + cmpAct); const li = $('cmpo' + cmpAct); if (li) li.scrollIntoView({ block: 'nearest' }); } else inp.removeAttribute('aria-activedescendant');
}
function cmpList(q0) {
  cmpQ = q0; cmpAct = -1; const q = norm(q0);
  $('cmphit').hidden = true;
  if (!MUNI) { cmpRes = []; cmpRender(); cmpStatus(t('cmp_loading')); loadMuni().then(() => { fillPicks(); if (cmpQ === q0) cmpList(q0); }); return; }
  if (q.length < 2) { cmpRes = []; cmpRender(); cmpStatus(''); $('cmppk').hidden = false; return; }
  $('cmppk').hidden = true;
  cmpRes = findMuni(q); cmpRender();
  cmpStatus(cmpRes.length ? t('cmp_n')(cmpRes.length) : t('cmp_none')(q0.trim()));
}
async function cmpPick(r, how) {
  if (how !== 'relang') logEvent('comparison_complete', { source: how || 'search', town_code: r[3], town: r[0], province: r[1], area_km2: r[2], verdict: r[2] <= 6.8 ? 'already_bigger' : 'not_yet', year: r[2] <= 6.8 ? 2026 : yearFor(r[2]) });
  cmpRes = []; cmpRender(); cmpStatus(''); $('cmppk').hidden = true; $('cmpq').value = r[0];
  const m = townMoment(r), yes = r[2] <= 6.8, a = r[2].toLocaleString(loc()); cmpHit = m;
  $('cmpv').textContent = yes ? t('strip_real') : t('hyp_tag'); $('cmpv').className = yes ? '' : 'h';
  $('cmpt').textContent = yes ? t('cmp_yes_h')(r[0]) : t('cmp_not_h')(r[0], m.ty);
  $('cmps').textContent = yes ? t('cmp_yes_s')(r[0], a) : t('cmp_not_s')(r[0], a);
  $('cmpl1').textContent = t('cmp_now') + ' · ' + (6.8).toLocaleString(loc()) + ' km²'; $('cmpl2').textContent = r[0] + ' · ' + a + ' km²';
  $('cmpgo').hidden = yes;
  $('cmpwa').href = 'https://wa.me/?text=' + encodeURIComponent(shareText(m) + ' ' + link(m));
  $('cmphit').hidden = false; if (cmpOpen) $('cmpt').focus({ preventScroll: true });
  // on the live site each town has its own address; in the prototype, a hash
  if (!cmpOpen) { } else if (document.querySelector('meta[name="gr-dist"]')) history.replaceState(null, '', '/' + (lang === 'es' ? m.slugEs : m.slug)); else history.replaceState(null, '', '#' + (lang === 'es' ? 'es-' : '') + 'town-' + r[3]);
  const cv3 = $('cmpc'), fig = $('cmpfig'), f = GEOF[r[4]];
  // outlines come in one file per province: until it arrives, show a small loading line, not half a drawing
  if (!f || !f.d) { fig.classList.add('loading'); cv3.getContext('2d').clearRect(0, 0, cv3.width, cv3.height); }
  m.geo = await geoFile(r[4]).then(d => d && d[r[3]] || null);
  if (cmpHit !== m) return;
  fig.classList.remove('loading');
  placeLabels(silhouettes(cv3, 2026, m.geo), $('cmpl1'), $('cmpl2'), cv3.clientWidth);
}
let cmpLeft = null; // the town result closed last, kept so a language switch can bring it back
function cmpShow(on, opener) {
  if (on === cmpOpen) return;
  // the town's own address only while its result is on screen
  if (!on && document.querySelector('meta[name="gr-dist"]') && /^\/(es\/tu-pueblo|your-town)\//.test(location.pathname)) history.replaceState(null, '', lang === 'es' ? '/es/' : '/');
  cmpLeft = !on && cmpHit && cmpHit.town ? cmpHit.town : null;
  cmpOpen = on; const P = $('cmp');
  document.body.classList.toggle('cmpopen', on); P.hidden = !on;
  ['head', 'dock', 'top', 'league', 'simp', 'cmpcta'].forEach(id => { const el = $(id); if (el) el.inert = on || (id === 'simp' && !document.body.classList.contains('sim')) || (id === 'cmpcta' && !document.body.classList.contains('cmpin')); });
  if (on) { cmpOpener = opener || document.activeElement; if (!MUNI) loadMuni().then(fillPicks); vv(); if (!cmpHit) { $('cmpq').value = ''; cmpList(''); } setTimeout(() => $('cmpq').focus(), 30); }
  else if (cmpOpener && cmpOpener.focus) cmpOpener.focus({ preventScroll: true });
}
// the panel follows the visual viewport, so results stay above the on-screen keyboard
function vv() { const v = window.visualViewport; if (!v) return; const P = $('cmp'); P.style.setProperty('--vvh', v.height + 'px'); P.style.setProperty('--vvt', v.offsetTop + 'px'); }
if (window.visualViewport) { visualViewport.addEventListener('resize', vv); visualViewport.addEventListener('scroll', vv); }
const trackSearch = debounce((source, q) => { q = norm(q); if (q.length >= 2 && MUNI) logEvent('town_search', { source, query_length: q.length, results: findMuni(q).length }); }, 1200);
$('cmpq').addEventListener('input', ev => { cmpList(ev.target.value); trackSearch('compare', ev.target.value); });
$('cmpq').addEventListener('focus', ev => { if (cmpHit) ev.target.select(); });
$('cmpq').addEventListener('keydown', ev => {
  const n = cmpRes.length;
  if (ev.key === 'ArrowDown' && n) { cmpAct = (cmpAct + 1) % n; cmpRender(); ev.preventDefault(); }
  else if (ev.key === 'ArrowUp' && n) { cmpAct = (cmpAct - 1 + n) % n; cmpRender(); ev.preventDefault(); }
  else if (ev.key === 'Enter' && n) { cmpPick(cmpRes[Math.max(0, cmpAct)]); ev.preventDefault(); }
  else if (ev.key === 'Escape' && ($('cmpq').value || n)) { $('cmpq').value = ''; cmpList(''); ev.preventDefault(); ev.stopPropagation(); }
});
$('cmpres').addEventListener('click', ev => { const li = ev.target.closest('li[data-i]'); if (li) cmpPick(cmpRes[+li.dataset.i]); });
$('cmpres').addEventListener('pointermove', ev => { const li = ev.target.closest('li[data-i]'); if (li && +li.dataset.i !== cmpAct) { cmpAct = +li.dataset.i; document.querySelectorAll('#cmpres li').forEach((x, i) => x.setAttribute('aria-selected', i === cmpAct)); } });
$('cmpb').addEventListener('click', ev => { logEvent('compare_open', { source: 'header' }); cmpShow(true, ev.currentTarget); });
$('cmpfake').addEventListener('click', ev => cmpShow(true, ev.currentTarget));
$('cmpx').addEventListener('click', () => cmpShow(false));
$('cmpdim').addEventListener('click', () => cmpShow(false));
$('cmpnew').addEventListener('click', () => { cmpHit = null; $('cmpq').value = ''; cmpList(''); $('cmpq').focus(); });
addEventListener('keydown', ev => {
  if (!cmpOpen || $('sheet').classList.contains('open')) return;
  if (ev.key === 'Escape') { cmpShow(false); return; }
  if (ev.key === 'Tab') { const f = [...$('cmp').querySelectorAll('button:not([hidden]),a[href]:not([hidden]),input')].filter(x => x.offsetParent !== null); if (!f.length) return; const i = f.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { f[f.length - 1].focus(); ev.preventDefault(); } else if (!ev.shiftKey && i === f.length - 1) { f[0].focus(); ev.preventDefault(); } }
});
$('cmpshare').addEventListener('click', () => { if (cmpHit) openSheet(cmpHit); });
$('cmpwa').addEventListener('click', () => cmpHit && trackShare('share', { id: cmpHit.id, via: 'whatsapp' }));
$('cmpgo').addEventListener('click', () => { if (!cmpHit) return; logEvent('comparison_show_year', { town_code: cmpHit.town && cmpHit.town[3], year: cmpHit.ty }); const y = cmpHit.ty; cmpShow(false); simYear = y; $('simr').value = yearToSim(simYear); goYear(y); });
window.__dbg = { get hit() { return cmpHit; }, card: (m, f) => card(m, f) };
function cmpRoute(code, slug) {
  loadMuni().then(() => { fillPicks(); const r = MUNI.find(x => (code && x[3] === code) || (slug && townSlug(x) === slug)); if (!r) return; const st = STOPS.find(x => x.cmp); jump((st.a + 0.3) * VH); cmpShow(true); cmpPick(r, 'link'); setTimeout(() => { seenOn = true; }, 400); });
}

// ---------- headline, kinetic number, sources ----------
const esc = x => x.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function setStory(o) {
  const h = L(o, 'head') || '';
  $('sh').toggleAttribute('aria-hidden', !h);
  $('sh').innerHTML = esc(h).replace(/\[\[(.+?)\]\]/, (_, k) => `<span class="kn" data-v="${k}">${k}</span>`);
  $('sb').textContent = L(o, 'body') || ''; $('sb').style.display = L(o, 'body') ? '' : 'none';
  { const ebx = $('eb'), hyp = o.k === 'model' && STOPS.indexOf(o) >= STOPS.findIndex(x => x.id === 'turn'), tg = L(o, 'tag') || ''; ebx.textContent = hyp ? t('eb_hyp') + (tg ? ' · ' + tg : '') : tg; ebx.className = hyp ? 'h' : ''; ebx.hidden = !ebx.textContent; }
  const kn = $('sh').querySelector('.kn');
  if (kn && /^\d+$/.test(kn.dataset.v) && !reduce.matches) {
    const to = +kn.dataset.v, t0 = performance.now(), loc = lang === 'es' ? 'es-ES' : 'en-GB';
    const step = now => { const f = clamp((now - t0) / 900, 0, 1), v = Math.round(to * (1 - Math.pow(1 - f, 3))); kn.textContent = v.toLocaleString(loc).replace(/[.,\s]/g, ''); if (f < 1 && kn.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const d = $('srcd'); d.open = false;
  if (o.note) {
    d.hidden = false;
    $('srcp').innerHTML = esc(L(o, 'note')) + (o.src && o.src.length ? '<br>' + o.src.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(' · ') : '');
  } else d.hidden = true;
}

// ---------- per frame ----------
function compute() {
  const vh = VH;
  const u = scrollY / vh;
  const st = stateAt(u);
  const A = STOPS[st.i], B = STOPS[st.j];
  const e = ss(clamp(st.f, 0, 1));
  // reduced motion: the map cuts between screens behind a short fade instead of zooming and panning
  const rm = reduce.matches, em = rm ? (st.f < 0.5 ? 0 : 1) : e;
  const fade = rm && st.i !== st.j ? clamp(1 - Math.abs(st.f - 0.5) / 0.2, 0, 1) : 0;
  let year = A.y + (B.y - A.y) * em;
  if (A.sim && B.sim) year = simYear;
  const model = (A.k === 'model' || A.k === 'hook') && (B.k === 'model' || B.k === 'hook');
  const hull = (A.k === 'model' || A.k === 'hook' ? 1 : 0) * (1 - em) + (B.k === 'model' || B.k === 'hook' ? 1 : 0) * em;
  return { u, st, A, B, e, em, fade, year, hull, model };
}
function frame() {
  const S = compute(); cur = S;
  let cam = camAt(S.year);
  if (S.A.cam || S.B.cam) {
    const ca = S.A.cam || camAt(S.A.y), cb = S.B.cam || camAt(S.B.y), q = S.em;
    cam = { rf: Math.exp(Math.log(ca.rf) + (Math.log(cb.rf) - Math.log(ca.rf)) * q), lon: ca.lon + (cb.lon - ca.lon) * q, lat: ca.lat + (cb.lat - ca.lat) * q };
  }
  const atEnd = S.A.id === 'asia' && S.B.id === 'asia';
  if (atEnd) { cam = { ...cam, lon: cam.lon + spin }; if (!spinning && !reduce.matches && gl) { spinning = true; requestAnimationFrame(spinLoop); } }
  document.body.classList.toggle('end', atEnd);
  $('rmfade').style.opacity = S.fade;
  document.documentElement.classList.toggle('rm', reduce.matches);
  const { year, A, B, e } = S;
  const kmpp = cam.rf * (W < 600 ? 1.12 : 1.24) / (Math.min(W, H) / 2);
  const hookW = A.k === 'hook' ? 1 - e : 0;
  const ox = W > H && W >= 900 ? W * 0.14 : 0, oy = W < 600 ? -H * (0.08 + 0.06 * hookW) : H * 0.04;
  const s = SCALE(Math.max(year, 2026));
  if (!gl) render2d(cam, kmpp, ox, oy, s, S.hull);
  else {
  gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uKmpp, kmpp / dpr);
  gl.uniform2f(U.uC, cam.lat * D2R, cam.lon * D2R); gl.uniform2f(U.uSC, Math.sin(cam.lat * D2R), Math.cos(cam.lat * D2R)); gl.uniform1f(U.uDL, (cam.lon - ANCHOR[1]) * D2R); gl.uniform2f(U.uOff, ox * dpr, oy * dpr); gl.uniform1f(U.uS, s);
  gl.uniform1f(U.uHull, S.hull); gl.uniform1f(U.uYear, year); gl.uniform1f(U.uDpr, dpr);
  gl.uniform1i(U.uMode, 'abc'.indexOf(theme));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // projection for overlays
  const c0 = cam.lat * D2R, l0 = cam.lon * D2R;
  const proj = (lat, lon) => {
    const p = lat * D2R, l = lon * D2R - l0;
    const cc = Math.sin(c0) * Math.sin(p) + Math.cos(c0) * Math.cos(p) * Math.cos(l);
    const x = R * Math.cos(p) * Math.sin(l), y = R * (Math.cos(c0) * Math.sin(p) - Math.sin(c0) * Math.cos(p) * Math.cos(l));
    return [W / 2 + ox + x / kmpp, H / 2 - oy - y / kmpp, cc];
  };
  // labels
  const labOn = S.hull > 0.5 && A.k !== 'hook';
  const tgt = (e < .5 ? A : B).pt, phone = W < 600;
  for (const p of PLACES) {
    const [x, y, cc] = proj(p.lat, p.lon);
    const vis = labOn && cc > 0.05 && cam.rf >= p.z[0] && cam.rf <= p.z[1] && x > 10 && x < W - 60 && y > 30 && y < H - 30;
    p.el.style.opacity = vis ? 1 : 0;
    if (!vis) continue;
    p.el.style.transform = `translate(${x - 3}px,${y - 3}px)`;
    p.el.classList.toggle('dot', phone && !p.c && !(tgt && !(e < .5 ? A : B).head && Math.abs(tgt[0] - p.lat) < 0.02 && Math.abs(tgt[1] - p.lon) < 0.02));
    if (!p.c) {
      const r = S.model && year >= p.r;
      p.el.classList.toggle('reached', r);
      p.el.lastChild.textContent = S.model && cam.rf < 1500 ? (r ? t('reached') + ' ' + p.r : p.r) : '';
    }
  }
  {
    const [x, y] = proj(ANCHOR[0] - 0.02, ANCHOR[1]);
    const vis = S.model && cam.rf > 9 && (W >= 600 || A.id === 'detour' || B.id === 'detour');
    gib.style.opacity = vis ? .9 : 0; gib.style.transform = `translate(${x - 3}px,${y - 3}px)`;
  }
  // shipping lane
  fc.setTransform(dpr, 0, 0, dpr, 0, 0); fc.clearRect(0, 0, W, H);
  if (!gl && S.hull > 0.01) hull2d(proj, s, S.hull);
  const la = S.model ? band(year, 3500, 3700, 5300, 5600) * band(cam.rf, 15, 25, 400, 700) : 0;
  laneLbl.style.opacity = 0;
  if (la > 0.01) {
    const acc = theme === 'c' ? '#e8312a' : theme === 'b' ? '#ffffff' : '#ffe9a8';
    fc.lineWidth = 2; fc.lineCap = 'round';
    let blocked = false;
    for (let k = 0; k < LANE.length - 1; k++) {
      const [a0, a1] = LANE[k], [b0, b1] = LANE[k + 1];
      for (let t = 0; t < 30; t++) {
        const lo = a0 + (b0 - a0) * t / 30, lt = a1 + (b1 - a1) * t / 30, lo2 = a0 + (b0 - a0) * (t + 1) / 30, lt2 = a1 + (b1 - a1) * (t + 1) / 30;
        const inside = gauge(lt, lo) <= s;
        if (inside) blocked = true;
        const p1 = proj(lt, lo), p2 = proj(lt2, lo2);
        fc.globalAlpha = la * (inside ? 1 : .75);
        fc.strokeStyle = inside ? acc : 'rgba(255,255,255,.85)';
        fc.setLineDash(inside ? [] : [6, 6]); fc.lineWidth = inside ? 4 : 2;
        fc.beginPath(); fc.moveTo(p1[0], p1[1]); fc.lineTo(p2[0], p2[1]); fc.stroke();
      }
    }
    fc.globalAlpha = 1; fc.setLineDash([]);
    const lp = proj(36.0, -6.9);
    laneLbl.textContent = blocked ? (year >= 3903 ? t('lane_closed') : t('lane_way')) : t('lane');
    laneLbl.style.transform = `translate(${Math.max(8, Math.min(W - 300, lp[0] - 60))}px,${lp[1] - 26}px)`;
  }
  // archive photos
  const ao = (A.k === 'arch' ? 1 - e : 0) + (B.k === 'arch' ? e : 0);
  arch.style.opacity = Math.max(A.k === 'arch' && B.k === 'arch' ? 1 : 0, ao);
  STOPS.forEach(s2 => { if (s2.fig && S.u > s2.a - 3) { const im = s2.fig.querySelector('img[data-src]'); if (im) { im.src = im.dataset.src + '.' + EXT; im.removeAttribute('data-src'); } } });
  STOPS.forEach(s2 => { if (!s2.fig) return; let o = 0; if (s2 === A) o = 1 - e; if (s2 === B) o = Math.max(o, e); if (A.img && B.img) o = s2 === A ? clamp(1 - e / 0.3, 0, 1) : s2 === B ? clamp((e - 0.7) / 0.3, 0, 1) : 0; s2.fig.style.opacity = o; if (o > 0 && !reduce.matches) { const q = clamp((S.u - s2.a + 0.8) / (s2.b - s2.a + 1.6), 0, 1); s2.fig.querySelector('img').style.transform = `scale(${1.16 - 0.14 * q}) translateY(${(0.5 - q) * 2}%)`; } });
  // reclaimed land, drawn as football pitches to scale near each site
  const mapVis = 1 - Math.max(A.k === 'arch' && B.k === 'arch' ? 1 : 0, ao);
  if (!S.model && year <= 2026.5 && mapVis > 0.02) drawPitches(S, proj, kmpp, mapVis);
  // the 2026 outline stays as a dashed ghost while the lifetime projection grows
  const gw = (A.life ? 1 - e : 0) + (B.life ? e : 0) + (A.id === 'turn' && B.life ? 0 : 0);
  if (gw > 0.02) {
    const k0 = Math.cos(ANCHOR[0] * D2R) * 111320;
    fc.save(); fc.globalAlpha = Math.min(1, gw * 1.5); fc.setLineDash([6, 4]); fc.strokeStyle = '#ffffff'; fc.lineWidth = 2.2; fc.beginPath();
    let top = null;
    HULL.forEach(([x, y], i) => { const q = proj(ANCHOR[0] + y * 1000 / 110574, ANCHOR[1] + x * 1000 / k0); if (!top || q[1] < top[1]) top = q; i ? fc.lineTo(q[0], q[1]) : fc.moveTo(q[0], q[1]); });
    fc.closePath(); fc.stroke(); fc.setLineDash([]);
    if (top) { fc.font = '600 13px "IBM Plex Sans Condensed",sans-serif'; fc.fillStyle = '#f2f6fc'; fc.fillText('2026', top[0] + 6, top[1] - 6); }
    fc.restore();
  }
  // hook
  const hv = A.k === 'hook' ? 1 - clamp(e * 2.2, 0, 1) : 0;
  $('hook').style.opacity = hv; $('head').style.opacity = 1 - hv;
  const yi = Math.round(year);
  const dS = (e < 0.08 ? A : e > 0.92 ? B : null), dtxt = dS && dS.date ? (lang === 'es' ? dS.date.replace('–', '-') : dS.date) : String(yi);
  if ($('yr').textContent !== dtxt) $('yr').textContent = dtxt; $('yr').classList.toggle('rng', dtxt.length > 5);
  // evidence ledger: football pitches
  const ev = (A.led ? 1 - e : 0) + (B.led ? e : 0);
  $('evid').style.opacity = clamp(ev * 1.4 - 0.2, 0, 1); $('imcred').classList.toggle('off', ev > 0.5);
  if (ev > 0.5 && pitchEls.dataset.on !== '1') {
    pitchEls.dataset.on = '1';
    PT.forEach((el, i) => { if (i >= 680) { el.className = 'pt on fresh'; el.style.animationDelay = ((i - 680) * 6) + 'ms'; } });
    clearTimeout(pitchEls._t); pitchEls._t = setTimeout(() => PT.forEach(el => el.classList.remove('fresh')), 2600);
  } else if (ev < 0.05 && pitchEls.dataset.on === '1') { pitchEls.dataset.on = ''; PT.forEach((el, i) => { if (i >= 680) el.className = 'pt'; }); }
  // counter: each history screen's own figure; projected area once the future starts
  const cS = e < .5 ? A : B, modelNow = cS.k === 'model';
  if (window.__ready) seen(cS);
  let main = '', unit = '', sub = '', pre = '';
  if (S.model && year > 2026.5 && !cS.life) {
    const a = AREA(year), loc = lang === 'es' ? 'es-ES' : 'en-GB', WU = lang === 'es' ? 87597 : 20736.74, EU = AREAS.find(r => r[0] === 'Europe')[1];
    let v;
    if (a < 200) { v = a * 1e6 / PITCH; unit = t('u_pitch'); }
    else if (a < WU) { v = a / 6.8; unit = t('u_gib'); }
    else if (a < EU) { v = a / WU; unit = t('u_wales'); }
    else { v = a / EU; unit = t('u_europe'); }
    main = v < 10 ? v.toLocaleString(loc, { maximumFractionDigits: 1 }) : Math.round(v).toLocaleString(loc);
    if (main === '1') unit = t({ [t('u_gib')]: 'u1_gib', [t('u_wales')]: 'u1_wales', [t('u_europe')]: 'u1_europe' }[unit] || 'u_pitch');
    sub = t('proj_area')(fmtA(a));
  } else if (cS.num) { main = L(cS, 'num'); unit = L(cS, 'numu') || ''; pre = L(cS, 'nump') || ''; }
  if (cS.life || (A.life && B.life)) { main = '+' + Math.round((AREA(year) - 6.8) * 1e6 / PITCH).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB'); unit = t('u_more'); sub = ''; pre = ''; }
  const mshow = !!main && !cS.led && A.k !== 'hook';
  $('meter').style.visibility = mshow ? 'visible' : 'hidden';
  if (mshow) { const rw = $('row'), wide = W < 600 && unit.length > (W < 350 ? 9 : 20); if (rw.classList.contains('mwide') !== wide) { rw.classList.toggle('mwide', wide); requestAnimationFrame(() => document.documentElement.style.setProperty('--dockh', $('dock').offsetHeight + 'px')); } }
  if (mshow) { $('arp').textContent = pre; $('arp').style.display = pre ? '' : 'none'; $('ar').textContent = main; $('aru').textContent = unit; $('ark').textContent = sub; $('ark').style.display = sub ? '' : 'none'; }
  $('ar').classList.toggle('long', main.length > 8);
  const iNow = STOPS.indexOf(cS), iRev = STOPS.findIndex(s2 => s2.id === 'reveal');
  const proj2 = iNow > iRev || (cS.id === 'reveal' && e > 0.5);
  $('htag').style.opacity = proj2 ? 1 : 0; document.body.classList.toggle('proj', proj2);
  $('htag').textContent = innerWidth < 600 ? t('hyp') : t('hyp_tag');
  const iTurn = STOPS.findIndex(s2 => s2.id === 'turn');
  document.body.classList.toggle('fut', STOPS.indexOf(cS) >= iTurn);
  { const on = STOPS.indexOf(cS) > iTurn && !cS.sim; if ($('illus').hidden === on) $('illus').hidden = !on; }
  // league table
  const lw = (A.league ? 1 - e : 0) + (B.league ? e : 0);
  $('league').style.opacity = clamp(lw * 1.5 - 0.25, 0, 1);
  if (lw > 0.02) drawLeague(Math.max(year, 2026));
  // a pitch rising from the sea
  const sw = (A.sea ? 1 - e : 0) + (B.sea ? e : 0);
  $('sea').style.opacity = clamp(sw * 1.4 - 0.2, 0, 1);
  if (sw > 0.02 && !seaOn) { seaOn = true; seaT0 = performance.now() - 1400; requestAnimationFrame(seaLoop); }
  // compare: a search prompt on its own screen; the button lives in the top bar
  const cmpIn = !!((A.cmp && B.cmp) || (B.cmp && e > 0.6) || (A.cmp && e < 0.4));
  if (document.body.classList.contains('cmpin') !== cmpIn) { document.body.classList.toggle('cmpin', cmpIn); $('cmpcta').hidden = !cmpIn; if (cmpIn) fillPicks(); }
  // simulator
  const simOn = !!((A.sim && B.sim) || (B.sim && e > 0.6));
  if (document.body.classList.contains('sim') !== simOn) { document.body.classList.toggle('sim', simOn); $('simp').inert = !simOn; }
  if (simOn) simPanel();
  // the big stamp: once at the turn, once at the end
  const stA = A.stamp ? (A === B ? 1 : 1 - e) : 0, stB = B.stamp ? e : 0, stv = Math.max(stA, stB);
  const stObj = stB > stA ? B : A;
  const bs = $('bigstamp');
  bs.style.opacity = clamp(stv * 1.6 - 0.3, 0, 1); $('dim').style.opacity = clamp(stv * 1.6 - 0.3, 0, 1) * 0.8;
  const sc = 1 + (1 - clamp(stv * 1.3, 0, 1)) * 0.9;
  bs.style.transform = `translate(-50%,-50%) rotate(-7deg) scale(${reduce.matches ? 1 : sc})`;
  if (stObj.stamp) { $('bsb').textContent = stObj.stamp === 1 ? t('hyp_tag') : t('ppp'); $('bss').textContent = ''; }
  // story
  const sObj = e < .5 ? A : B; const so = e < .5 ? 1 - clamp(e * 3, 0, 1) : clamp((e - .66) * 3, 0, 1);
  const story = $('story');
  if (story.dataset.id !== sObj.id + lang) { story.dataset.id = sObj.id + lang; setStory(sObj); }
  const same = A.head && A.head === B.head;
  story.style.opacity = sObj.head ? (same ? 1 : so) : 0;
  if (sObj.pt && sObj.head && so > 0.02 && hv < 0.5) {
    const [px, py, pc] = proj(sObj.pt[0], sObj.pt[1]);
    const r = $('sh').getBoundingClientRect(), dockTop = $('dock').getBoundingClientRect().top + 18;
    const below = py > r.bottom + 24, right = px > r.right + 40;
    if (pc > 0 && px > 8 && px < W - 8 && py > 60 && py < dockTop && (below || right)) {
      fc.globalAlpha = so; fc.strokeStyle = '#e8312a'; fc.fillStyle = '#e8312a'; fc.lineWidth = 1.6; fc.setLineDash([]);
      let sx, sy;
      if (below) { sx = Math.min(Math.max(r.left + 1, 12), W - 12); sy = r.bottom + 12; }
      else { sx = r.right + 14; sy = r.bottom - 10; }
      fc.beginPath(); fc.moveTo(sx, sy); fc.lineTo(px, sy); fc.lineTo(px, py + (py > sy ? -9 : 9)); fc.stroke();
      fc.fillRect(sx - 3, sy - 3, 6, 6);
      fc.lineWidth = 2; fc.beginPath(); fc.arc(px, py, 9, 0, Math.PI * 2); fc.stroke();
      fc.globalAlpha = 1;
    }
  }
  // silent stops: ring the place on the map instead
  if (sObj.pt && !sObj.head && so > 0.02) {
    const [px, py, pc] = proj(sObj.pt[0], sObj.pt[1]);
    if (pc > 0) { fc.globalAlpha = so; fc.strokeStyle = '#e8312a'; fc.lineWidth = 2.5; fc.beginPath(); fc.arc(px, py, 13, 0, Math.PI * 2); fc.stroke(); fc.globalAlpha = 1; }
  }
  // the long way round
  const inD = A.id === 'detour' || B.id === 'detour';
  if (inD) {
    let dk = 0, dop = 1;
    if (B.id === 'detour' && A.id !== 'detour') { dk = e * 0.25; dop = e; }
    else if (A.id === 'detour' && B.id === 'detour') dk = 0.25 + S.st.hp * 1.1;
    else { dk = 1; dop = 1 - e; }
    if (reduce.matches) dk = 1;
    dk = clamp(dk, 0, 1);
    const pts = DETOUR.map(([lo, la]) => proj(la, lo));
    const segs = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(d); tot += d; }
    fc.globalAlpha = dop * 0.7; fc.strokeStyle = '#f2f6fc'; fc.lineWidth = 1.5; fc.setLineDash([3, 5]);
    fc.beginPath(); DIRECT.forEach(([lo, la], i) => { const q = proj(la, lo); i ? fc.lineTo(q[0], q[1]) : fc.moveTo(q[0], q[1]); }); fc.stroke();
    fc.globalAlpha = dop; fc.strokeStyle = '#e8312a'; fc.lineWidth = 3; fc.setLineDash([]);
    let left = tot * dk; fc.beginPath(); fc.moveTo(pts[0][0], pts[0][1]);
    let endP = pts[0];
    for (let i = 0; i < segs.length && left > 0; i++) { const f2 = Math.min(1, left / segs[i]); endP = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f2, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f2]; fc.lineTo(endP[0], endP[1]); left -= segs[i]; }
    fc.stroke();
    fc.fillStyle = '#e8312a'; fc.beginPath(); fc.arc(endP[0], endP[1], 5, 0, Math.PI * 2); fc.fill();
    const g = proj(ANCHOR[0], ANCHOR[1]); fc.lineWidth = 3; fc.beginPath(); fc.moveTo(g[0] - 7, g[1] - 7); fc.lineTo(g[0] + 7, g[1] + 7); fc.moveTo(g[0] + 7, g[1] - 7); fc.lineTo(g[0] - 7, g[1] + 7); fc.stroke();
    fc.globalAlpha = 1;
  }
  // dock
  const p = S.u / TOTAL;
  $('fill').style.width = clamp(p, 0, 1) * 100 + '%'; $('thumb').style.left = clamp(p, 0, 1) * 100 + '%';
  track.setAttribute('aria-valuenow', yi);
  STOPS.forEach(s2 => s2.tk && s2.tk.classList.toggle('on', S.u >= s2.a));
  { let k = 0; SECS.forEach((c, i) => { if (S.u >= c.st.a - 0.35) k = i; }); SECS.forEach((c, i) => { const on = i === k; if (c.b.classList.contains('on') !== on) { c.b.classList.toggle('on', on); c.b.setAttribute('aria-current', on ? 'step' : 'false'); } }); }
  if (landing >= 0 && Math.abs(S.u - landing) > 1.4) { landing = -1; $('restart').hidden = true; document.body.classList.remove('landing'); }
  const ms = moment();
  const mkey = ms.id + lang + (ms.sim ? simYear : '');
  if ($('hlt').dataset.id !== mkey) {
    $('hlt').dataset.id = mkey; $('hlt').textContent = shareText(ms);
    $('sendl').textContent = L(ms, 'tell') || t('share_this');
    $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(shareText(ms) + ' ' + link(ms));
    $('fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(link(ms));
    $('xx').href = 'https://x.com/intent/post?text=' + encodeURIComponent(shareText(ms)) + '&url=' + encodeURIComponent(link(ms));
    const sb = $('send'); sb.classList.remove('pulse'); void sb.offsetWidth; if (ms.share && !reduce.matches) sb.classList.add('pulse');
    showCount(ms);
  }
  fitPanels(cS);
}
function showCount(m) { }
// the moment a share refers to: last stop with share text that has been reached
function moment() {
  const S = cur; let m = STOPS[0];
  for (const s of STOPS) if (s.share && S.u >= s.a - 0.25) m = s;
  return m;
}
const shareText = m => m.town ? (m.town[2] <= 6.8 ? t('cmp_sh_yes')(m.town[0]) : t('cmp_sh_not')(m.town[0], m.ty)) : m.sim ? t('sim_st')(simYear, fmtA(AREA(simYear)), (countSmaller(AREA(simYear)) ?? 0).toLocaleString(loc())) : (L(m, 'share') || t('q'));
const link = m => m.sim ? BASE + (lang === 'es' ? 'es/' : '') + '#sim-' + simYear : BASE + (lang === 'es' ? (m.slugEs ?? 'es/') : (m.slug ?? ''));
// share events go to an analytics endpoint only if one is configured; no counts are shown without real data

let raf = 0, spin = 0, spinning = false;
function spinLoop() { if (!(cur && cur.A.id === 'asia' && cur.B.id === 'asia')) { spinning = false; return; } spin += 0.12; frame(); requestAnimationFrame(spinLoop); }
const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
addEventListener('scroll', req, { passive: true });
addEventListener('resize', size);

// ---------- scrubber ----------
function seek(clientX) { const r = track.getBoundingClientRect(); const p = clamp((clientX - r.left) / r.width, 0, 1); jump(p * TOTAL * VH); }
let drag = false;
track.addEventListener('pointerdown', ev => { drag = true; track.setPointerCapture(ev.pointerId); seek(ev.clientX); });
track.addEventListener('pointermove', ev => { if (drag) seek(ev.clientX); });
track.addEventListener('pointerup', () => drag = false);
track.addEventListener('pointercancel', () => drag = false);
track.addEventListener('touchmove', ev => { if (drag) ev.preventDefault(); }, { passive: false });
track.addEventListener('keydown', ev => {
  const i = STOPS.findIndex(s => cur.u < s.a - 0.01);
  if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { const s = STOPS[i < 0 ? STOPS.length - 1 : i]; scrollTo({ top: (s.a + 0.05) * VH }); ev.preventDefault(); }
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { let k = STOPS.length - 1; while (k > 0 && STOPS[k].a >= cur.u - 0.06) k--; scrollTo({ top: (STOPS[k].a + 0.05) * VH }); ev.preventDefault(); }
});
const goYear = y => { let best = STOPS[0]; for (const s of STOPS) if (s.k !== 'arch' && Math.abs(s.y - y) < Math.abs(best.y - y)) best = s; if (y > 2026 && !STOPS.some(s => s.y === y)) { for (let i = 1; i < STOPS.length; i++) { const a = STOPS[i - 1], b = STOPS[i]; if (a.k === 'model' && b.k === 'model' && y > a.y && y < b.y) { let lo = 0, hi = 1; for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; (a.y + (b.y - a.y) * ss(m) < y) ? lo = m : hi = m; } return scrollTo({ top: (a.b + (b.a - a.b) * lo) * VH }); } } } scrollTo({ top: (best.a + 0.05) * VH }); };

// ---------- themes ----------
function setTheme(t) {
  theme = t; document.body.className = 't' + t;
  
  last = null; req();
}


// ---------- sharing ----------
let counts = {}; try { counts = JSON.parse(localStorage.getItem('xr-counts') || '{}'); } catch (e) { }
function bump(id) { counts[id] = (counts[id] || 0) + 1; try { localStorage.setItem('xr-counts', JSON.stringify(counts)); } catch (e) { } const m = STOPS.find(s => s.id === id); if (m) showCount(m); $('sh-n').textContent = t('on_moment')(counts[id]); }
let fmt = 'p', shareM = null, sheetOpener = null;
function closeSheet() { if (!$('sheet').classList.contains('open')) return; $('sheet').classList.remove('open'); if (sheetOpener && sheetOpener.focus) sheetOpener.focus({ preventScroll: true }); }
const FONTS = { a: ['"Instrument Serif"', '"Inter Tight"', 'italic '], b: ['"Archivo"', '"Archivo"', ''], c: ['"IBM Plex Sans Condensed"', '"IBM Plex Sans Condensed"', ''] };
function wrap(ctx, text, maxW) { const w = text.split(' '); const lines = []; let l = ''; for (const x of w) { const t = l ? l + ' ' + x : x; if (ctx.measureText(t).width > maxW && l) { lines.push(l); l = x; } else l = t; } if (l) lines.push(l); return lines; }
function card(m, f) {
  const Wc = f === 'o' ? 1200 : 1080, Hc = f === 's' ? 1920 : f === 'q' ? 1080 : f === 'o' ? 630 : 1350;
  const c = document.createElement('canvas'); c.width = Wc; c.height = Hc; const x = c.getContext('2d');
  // map snapshot: cover crop
  if (m.town) return townCard(m, f, c, x, Wc, Hc);
  const sw = cv.width, shh = cv.height; const sc = Math.max(Wc / sw, Hc / shh);
  const srcC = m.sea && $('sea').width ? $('sea') : cv; const sw2c = srcC.width, sh2c = srcC.height, sc2 = Math.max(Wc / sw2c, Hc / sh2c);
  x.drawImage(srcC, (Wc - sw2c * sc2) / 2, (Hc - sh2c * sc2) / 2 - (f === 's' ? 0 : Hc * 0.04), sw2c * sc2, sh2c * sc2);
  if (!gl && srcC === cv) x.drawImage(fx, (Wc - sw2c * sc2) / 2, (Hc - sh2c * sc2) / 2 - (f === 's' ? 0 : Hc * 0.04), sw2c * sc2, sh2c * sc2);
  const [nf, uf, it] = FONTS[theme];
  const ink = theme === 'c' ? '#f2f6fc' : '#f6f4ef';
  const acc = theme === 'c' ? '#e8312a' : theme === 'b' ? '#7f97ff' : '#ffe9a8';
  let gr = x.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, 'rgba(6,20,51,.85)'); gr.addColorStop(.24, 'rgba(6,20,51,0)'); gr.addColorStop(.5, 'rgba(6,20,51,0)'); gr.addColorStop(.78, 'rgba(6,20,51,.88)'); gr.addColorStop(1, 'rgba(6,20,51,.96)');
  x.fillStyle = gr; x.fillRect(0, 0, Wc, Hc);
  if (f === 'o') { const gs = x.createLinearGradient(0, 0, Wc, 0); gs.addColorStop(0, 'rgba(6,20,51,.9)'); gs.addColorStop(.5, 'rgba(6,20,51,.75)'); gs.addColorStop(.7, 'rgba(6,20,51,0)'); x.fillStyle = gs; x.fillRect(0, 0, Wc, Hc); }
  const P = 64; x.fillStyle = ink; x.textBaseline = 'alphabetic';
  x.font = `700 44px ${uf}`; let yy = P + 44;
  for (const l of wrap(x, t('q'), Wc - P * 2)) { x.fillText(l, P, yy); yy += 54; }
  const model = m.k === 'model' && m.y > 2026;
  const hist = !model && m.card && m.id !== 'turn' && m.id !== 'now';
  const big = m.sim ? String(simYear) : m.id === 'speed' ? '+1' : m.id === 'league0' ? '388' : model ? String(m.y) : m.id === 'turn' ? '0.27%' : m.id === 'now' ? '+272' : hist ? (m.date || String(m.y)) : '+40%';
  const bottom = Hc - P;
  // footer
  x.font = `600 26px ${uf}`; x.fillStyle = 'rgba(255,255,255,.8)';
  x.fillText(link(m).replace('https://', '').replace(/\/$/, ''), P, bottom);
  x.font = `500 18px ${uf}`; x.fillStyle = 'rgba(255,255,255,.6)'; x.textAlign = 'right'; x.fillText(t('imagery'), Wc - P, bottom); x.textAlign = 'left';
  // label strip: real data or hypothetical projection, and on projections, what the map is
  const lab = model ? t('strip_model') : m.id === 'plans' ? (L(m, 'tag') || '').toUpperCase() : t('strip_real');
  x.font = `700 30px ${uf}`; const lw = x.measureText(lab).width + 36;
  x.fillStyle = model ? acc : 'rgba(255,255,255,.94)'; x.fillRect(P, bottom - 88, lw, 52);
  x.fillStyle = model ? '#fff' : '#111';
  x.fillText(lab, P + 18, bottom - 52);
  if (model) { x.font = `600 26px ${uf}`; const nt = t('illus_short'); if (P + lw + 18 + x.measureText(nt).width <= Wc - P) { x.fillStyle = 'rgba(255,255,255,.9)'; x.fillText(nt, P + lw + 18, bottom - 53); } }
  // area, headline phrase, then the big year above it
  { const at = fitText(x, model ? t('card_area')(fmtA(AREA(m.sim ? simYear : m.y))) : m.id === 'league0' ? t('card_l0a') : (hist && L(m, 'body')) || t('card_real_area'), Wc - P * 2, 1, 34, 22, s2 => `500 ${s2}px ${uf}`); x.fillStyle = 'rgba(255,255,255,.88)'; x.fillText(at.ls[0], P, bottom - 118); }
  let phrase = m.sim ? t('sim_card')(fmtA(AREA(simYear)), (countSmaller(AREA(simYear)) ?? 0).toLocaleString(loc())) : L(m, 'card') || (L(m, 'head') || '').replace(/^\d{4}:\s*/, '');
  if (model && !m.sim) phrase = phrase.replace(/\.?\s*\d{4}\.$/, '.');
  if (m.id === 'league0') phrase = t('card_l0');
  const fs = f === 'q' ? 64 : f === 'o' ? 50 : 76;
  x.fillStyle = ink; x.font = `${theme === 'b' ? '300' : theme === 'c' ? '700' : '400'} ${fs}px ${theme === 'a' ? nf : uf}`;
  const pl = wrap(x, model || m.id === 'turn' || hist || m.id === 'now' ? phrase.replace(/\[\[|\]\]/g, '') : t('card_real_line'), f === 'o' ? Wc * 0.56 : Wc - P * 2).reverse();
  let hy = bottom - 176;
  for (const l of pl) { x.fillText(l, P, hy); hy -= fs * 1.08; }
  let bs = f === 'q' ? 230 : f === 'o' ? 150 : 300;
  if (hy - 4 - bs * 0.74 < yy + 4) bs = Math.max(84, Math.floor((hy - 8 - yy) / 0.74));
  x.font = theme === 'b' ? `100 ${bs}px ${nf}` : `${it}${theme === 'c' ? '700' : '400'} ${bs}px ${nf}`;
  x.fillStyle = ink; x.fillText(big, P - 8, hy - 4);
  // projection label is the strip above; no extra stamp
  return c;
}
// wrap that also breaks long official names after "/" or "-", and shrinks type until it fits
function wrapB(ctx, text, maxW) {
  const toks = []; for (const w of text.split(' ')) { if (ctx.measureText(w).width <= maxW) { toks.push(w); continue; } const parts = w.replace(/([\/-])/g, '$1\u0000').split('\u0000'); let cur = ''; for (const p of parts) { if (cur && ctx.measureText(cur + p).width > maxW) { toks.push(cur + '\u200b'); cur = p; } else cur += p; } toks.push(cur); }
  const lines = []; let l = '';
  for (const tk of toks) { const glue = l && !l.endsWith('\u200b') ? ' ' : ''; const tt = l ? l + glue + tk : tk; if (l && ctx.measureText(tt.replace(/\u200b/g, '')).width > maxW) { lines.push(l.replace(/\u200b/g, '')); l = tk; } else l = tt; }
  if (l) lines.push(l.replace(/\u200b/g, '')); return lines;
}
function fitText(ctx, text, maxW, maxLines, size, min, font) {
  for (let fs = size; ; fs -= 2) { ctx.font = font(fs); const ls = wrapB(ctx, text, maxW); if ((ls.length <= maxLines && ls.every(l => ctx.measureText(l).width <= maxW)) || fs <= min) return { ls, fs }; }
}
function ellipsize(ctx, s, w) { if (ctx.measureText(s).width <= w) return s; while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
function townCard(m, f, c, x, Wc, Hc) {
  const r = m.town, yes = r[2] <= 6.8, a = r[2].toLocaleString(loc());
  const [nf, uf] = FONTS[theme], ink = '#f2f6fc', acc = '#e8312a', P = 64, bottom = Hc - P, TW = f === 'o' ? Wc * 0.55 - P : Wc - P * 2;
  x.fillStyle = '#0b2457'; x.fillRect(0, 0, Wc, Hc);
  x.strokeStyle = 'rgba(242,246,252,.07)'; x.lineWidth = 1; for (let g = 0; g < Wc; g += 40) { x.beginPath(); x.moveTo(g, 0); x.lineTo(g, Hc); x.stroke(); } for (let g = 0; g < Hc; g += 40) { x.beginPath(); x.moveTo(0, g); x.lineTo(Wc, g); x.stroke(); }
  x.fillStyle = ink; x.font = `700 44px ${uf}`; let yy = P + 44;
  for (const l of wrap(x, t('q'), f === 'o' ? TW : Wc - P * 2)) { x.fillText(l, P, yy); yy += 54; }
  // outlines at the same scale; each name and area sits directly under its own shape
  const sx = f === 'o' ? Wc * 0.58 : P, sy = f === 'o' ? P + 10 : yy + 28, swd = f === 'o' ? Wc - sx - P : Wc - P * 2;
  const O = f === 'o', LF = O ? 30 : 40, AF = O ? 26 : 32;
  const shh = O ? Hc - sy - P - 176 : f === 's' ? Hc * 0.36 : f === 'q' ? Hc * 0.2 : Hc * 0.26;
  x.save(); x.translate(sx, sy); const lay = silDraw(x, swd, shh, 2026, m.geo); x.restore();
  const gx = sx + lay.g[0], tx0 = sx + lay.t[0], ly = sy + shh + LF + 6;
  // Gibraltar's label keeps a readable minimum width; the town's label moves right if it has to
  const gl = fitText(x, t('cmp_now'), clamp(tx0 - gx - 24, O ? 130 : 180, O ? 260 : 340), 2, LF, Math.round(LF * 0.75), s2 => `700 ${s2}px ${uf}`);
  x.font = `700 ${gl.fs}px ${uf}`; x.fillStyle = '#ff6b63'; let gy = ly; gl.ls.forEach(l => { x.fillText(l, gx, gy); gy += gl.fs * 1.12; });
  x.font = `500 ${AF}px ${uf}`; x.fillStyle = 'rgba(242,246,252,.85)'; x.fillText((6.8).toLocaleString(loc()) + ' km²', gx, gy + 4);
  const gw = Math.max(...gl.ls.map(l => (x.font = `700 ${gl.fs}px ${uf}`, x.measureText(l).width)));
  const tx = Math.max(tx0, gx + gw + 28), tw = sx + swd - tx;
  const tl = fitText(x, r[0], Math.max(140, tw), 3, LF, Math.round(LF * 0.62), s2 => `700 ${s2}px ${uf}`);
  x.font = `700 ${tl.fs}px ${uf}`; x.fillStyle = ink; let ty = ly; tl.ls.forEach(l => { x.fillText(l, tx, ty); ty += tl.fs * 1.12; });
  x.font = `500 ${AF}px ${uf}`; x.fillStyle = 'rgba(242,246,252,.85)'; x.fillText(a + ' km²', tx, ty + 4);
  const labelsBottom = Math.max(gy, ty) + 10;
  // text stack, from the bottom up, shrunk until it clears what sits above it
  x.font = `500 16px ${uf}`; x.fillStyle = 'rgba(255,255,255,.55)'; x.textAlign = 'right'; x.fillText(t('card_bnd'), Wc - 24, Hc - 18); x.textAlign = 'left';
  { const lk = fitText(x, link(m).replace('https://', ''), O ? TW : Wc - P * 2, 1, 26, 18, s2 => `600 ${s2}px ${uf}`); x.font = `600 ${lk.fs}px ${uf}`; x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(ellipsize(x, lk.ls[0], O ? TW : Wc - P * 2), P, bottom); }
  const lab = yes ? t('strip_real') : t('strip_model'); x.font = `700 30px ${uf}`; const lw = x.measureText(lab).width + 36;
  x.fillStyle = yes ? 'rgba(255,255,255,.94)' : acc; x.fillRect(P, bottom - 88, lw, 52); x.fillStyle = yes ? '#111' : '#fff'; x.fillText(lab, P + 18, bottom - 52);
  const limit = (f === 'o' ? yy : labelsBottom) + 24;
  const base = f === 'q' ? 66 : O ? 52 : 80, bs0 = f === 'q' ? 180 : O ? 130 : 240;
  let ar, ph, bs, top;
  for (let k = 1; k >= 0.45; k -= 0.05) {
    ar = fitText(x, O ? t(yes ? 'card_ao_yes' : 'card_ao_not') : t(yes ? 'card_a_yes' : 'card_a_not'), TW, O ? 2 : 3, Math.max(24, Math.round(32 * Math.min(1, k + 0.2))), 24, s2 => `500 ${s2}px ${uf}`);
    ph = fitText(x, yes ? t('card_t_yes')(r[0]) : t('card_t_not')(r[0]), TW, f === 'o' || f === 'q' ? 3 : 4, Math.round(base * k), Math.round(base * k * 0.6), s2 => `700 ${s2}px ${uf}`);
    bs = Math.round(bs0 * k);
    top = bottom - 116 - (ar.ls.length - 1) * ar.fs * 1.25 - 26 - ph.ls.length * ph.fs * 1.08 - bs * 0.78;
    if (top >= limit) break;
  }
  x.font = `500 ${ar.fs}px ${uf}`; x.fillStyle = 'rgba(255,255,255,.88)'; let hy = bottom - 116;
  for (const l of ar.ls.slice().reverse()) { x.fillText(l, P, hy); hy -= ar.fs * 1.25; }
  hy -= 26;
  x.font = `700 ${ph.fs}px ${uf}`; x.fillStyle = ink; for (const l of ph.ls.slice().reverse()) { x.fillText(l, P, hy); hy -= ph.fs * 1.08; }
  x.font = `700 ${bs}px ${nf}`; x.fillStyle = yes ? ink : acc; x.fillText(yes ? t('cmp_big_yes') : String(m.ty), P - 8, hy - 4);
  return c;
}
function openSheet(m) {
  shareM = m || moment(); frame();
  const st = shareText(shareM), sl = link(shareM);
  $('sh-text').textContent = st + ' ' + sl;
  $('t-wa').href = 'https://wa.me/?text=' + encodeURIComponent(st + ' ' + sl);
  $('t-x').href = 'https://x.com/intent/post?text=' + encodeURIComponent(st) + '&url=' + encodeURIComponent(sl);
  $('t-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(sl);
  $('t-more').hidden = !navigator.share;
  $('t-li').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(sl);
  renderPrev();
  $('sh-n').textContent = t('on_moment')(counts[shareM.id] || 0);
  $('t-dl').hidden = IAB; $('sh-count').hidden = !IAB;
  logEvent('share_open', { id: shareM.id }); sheetOpener = document.activeElement; $('sheet').classList.add('open'); $('close').focus();
}
function renderPrev() { $('prev').src = card(shareM, fmt).toDataURL('image/jpeg', .9); }
$('send').addEventListener('click', () => openSheet());
$('wa').addEventListener('click', () => { bump(moment().id); trackShare('share', { id: moment().id, via: 'whatsapp' }); });
$('fb').addEventListener('click', () => trackShare('share', { id: moment().id, via: 'facebook' }));
$('xx').addEventListener('click', () => trackShare('share', { id: moment().id, via: 'x' }));
$('cp').addEventListener('click', async () => { const m = moment(); if (await copyText(shareText(m) + ' ' + link(m))) toast(t('copied')); else { openSheet(m); selectShareText(); toast(t('copy_fail')); } trackShare('share', { id: m.id, via: 'copy' }); });
$('t-fb').addEventListener('click', () => trackShare('share', { id: shareM.id, via: 'facebook' }));
$('t-more').addEventListener('click', async () => {
  const st = shareText(shareM), sl = link(shareM);
  try {
    const blob = await new Promise(r => card(shareM, fmt).toBlob(r, 'image/png'));
    const file = new File([blob], 'gibraltar-reclaimed.png', { type: 'image/png' });
    const data = { title: t('q'), text: st, url: sl };
    if (navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
    await navigator.share(data); trackShare('share', { id: shareM.id, via: 'native' });
  } catch (e) { }
});
$('close').addEventListener('click', closeSheet);
$('sheet').addEventListener('click', ev => { if (ev.target.id === 'sheet') closeSheet(); });
addEventListener('keydown', ev => {
  if (!$('sheet').classList.contains('open')) return;
  if (ev.key === 'Escape') { closeSheet(); ev.stopImmediatePropagation(); return; }
  if (ev.key === 'Tab') { const f = [...$('sheet').querySelectorAll('button:not([hidden]),a[href]:not([hidden])')].filter(x => x.offsetParent !== null); const i = f.indexOf(document.activeElement); if (ev.shiftKey && i <= 0) { f[f.length - 1].focus(); ev.preventDefault(); } else if (!ev.shiftKey && i === f.length - 1) { f[0].focus(); ev.preventDefault(); } }
}, true);
$('t-dl').addEventListener('click', () => { card(shareM, fmt).toBlob(b => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = `gibraltar-reclaimed-${shareM.id}-${fmt}${lang === 'es' ? '-es' : ''}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); trackShare('download', { id: shareM.id, fmt }); }, 'image/png'); });
document.querySelectorAll('#fmt button').forEach(b => b.addEventListener('click', () => { fmt = b.dataset.f; document.querySelectorAll('#fmt button').forEach(o => o.setAttribute('aria-pressed', o === b)); renderPrev(); }));
['t-wa', 't-x', 't-li'].forEach(id => $(id).addEventListener('click', () => { bump(shareM.id); trackShare('share', { id: shareM.id, via: { 't-wa': 'whatsapp', 't-x': 'x', 't-li': 'linkedin' }[id], fmt }); }));
$('t-copy').addEventListener('click', async () => { trackShare('share', { id: shareM.id, via: 'copy' }); if (await copyText(shareText(shareM) + ' ' + link(shareM))) toast(t('copied')); else { selectShareText(); toast(t('copy_fail')); } bump(shareM.id); });
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1800); }

// ---------- end section ----------
$('replay').addEventListener('click', () => scrollTo({ top: (STOPS[1].a + 0.05) * VH }));
$('sendend').addEventListener('click', () => { goYear(7854); setTimeout(() => openSheet(STOPS[STOPS.length - 1]), 60); });
const tsel = $('tsel');
function townOptions() {
  const v = tsel.value || 'La Línea';
  tsel.innerHTML = AREAS.map(r => `<option value="${r[0]}">${aName(r)} · ${r[1].toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB')} km²</option>`).join('');
  tsel.value = v;
}
function townUpdate() {
  const r = AREAS.find(v => v[0] === tsel.value); const n = aName(r), a = r[1]; const y = yearFor(a);
  const mx = Math.max(a, 6.8), loc = lang === 'es' ? 'es-ES' : 'en-GB';
  $('tbars').innerHTML = `<div class="bar g"><span>Gibraltar</span><div><i style="width:${Math.max(0.6, 6.8 / mx * 100)}%"></i></div><span>${(6.8).toLocaleString(loc, { minimumFractionDigits: 2 })} km²</span></div><div class="bar"><span></span><div><i style="width:${Math.max(0.6, a / mx * 100)}%"></i></div><span>${a.toLocaleString(loc)} km²</span></div>`;
  $('tbars').children[1].firstChild.textContent = n;
  $('tres').innerHTML = a <= 6.8 ? t('town_already')(n) : t('town_year')(n, y);
  tsel.dataset.y = y;
}
tsel.addEventListener('change', townUpdate);
$('tgo').addEventListener('click', () => goYear(Math.max(2026, +tsel.dataset.y)));
$('tshare').addEventListener('click', () => {
  const r = AREAS.find(v => v[0] === tsel.value); const n = aName(r), a = r[1]; const y = yearFor(a);
  const slugT = r[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^the /, '').replace(/[^a-z0-9]+/g, '-');
  const m = { id: 'town-' + r[0], k: 'model', y: Math.max(y, 2026), head: a <= 6.8 ? '' : '', card: a <= 6.8 ? t('town_head_already')(n) + '.' : t('town_head_year')(n, y).replace(/^\d{4}:\s*/, '') + '.', share: a <= 6.8 ? t('town_share_already')(n) : t('town_share_year')(n, y), slug: 'your-town/' + slugT, slugEs: 'es/tu-pueblo/' + slugT };
  goYear(m.y); setTimeout(() => openSheet(m), 80);
});
const MOM = STOPS.filter(s => s.k === 'model' && s.share && (s.y > 2026));
$('moments').innerHTML = MOM.map(s => `<button type="button" data-y="${s.y}"><b>${s.y}</b><span></span></button>`).join('');
$('moments').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { goYear(MOM[i].y); setTimeout(() => openSheet(MOM[i]), 80); }));
const TX = STOPS.filter(s => s.head);


// ---------- language ----------
function setLang(l) {
  lang = l; document.documentElement.lang = l;
  document.querySelectorAll('[data-t]').forEach(e => { const v = t(e.dataset.t); if (typeof v === 'string') e.innerHTML = v; });
  document.querySelectorAll('[data-tp]').forEach(e => e.placeholder = t(e.dataset.tp)); lgKey = '';
  document.querySelectorAll('[data-ta]').forEach(e => e.setAttribute('aria-label', t(e.dataset.ta)));
  document.querySelectorAll('#text [lang]').forEach(e => e.hidden = e.lang !== l);
  secLabels(); cueText(); if (cmpHit && cmpHit.town) cmpPick(cmpHit.town, 'relang');
  document.querySelectorAll('#dirs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  PLACES.forEach(p => { p.el.children[1].textContent = l === 'es' ? (p.ne || p.n) : p.n; });
  gib.children[1].textContent = t('gib');
  STOPS.forEach(s => { if (s.fig) s.fig.lastChild.textContent = L(s, 'cap'); });
  $('moments').querySelectorAll('button').forEach((b, i) => b.lastChild.textContent = shareText(MOM[i]));
  townOptions(); townUpdate();
  ['sima', 'ar'].forEach(id => { if (/^6[.,]80$/.test($(id).textContent)) $(id).textContent = l === 'es' ? '6,80' : '6.80'; });
  document.title = t('q_title'); const md = document.querySelector('meta[name=description]'); if (md) md.content = t('meta_d');
  if (cur) { last = null; $('hlt').dataset.id = ''; frame(); }
}
document.querySelectorAll('#dirs button').forEach(b => b.addEventListener('click', () => { if (b.dataset.l !== lang) logEvent('language_select', { from: lang, to: b.dataset.l }); const was = lang; setLang(b.dataset.l); langURL();
  // a town closed a moment ago, with its screen still showing, comes back in the new language at its own address
  if (was !== lang && cmpLeft && !cmpOpen && document.body.classList.contains('cmpin')) { const r = cmpLeft; cmpShow(true, b); cmpPick(r, 'relang'); } }));
// on the live site every page has an English and a Spanish address (home, milestones, towns);
// switching language swaps the address for its counterpart, so URL, language, result and share links agree
function langURL() {
  if (!document.querySelector('meta[name="gr-dist"]')) return;
  const p = decodeURIComponent(location.pathname).replace(/^\/|\/$/g, '');
  let np = null;
  const tm = p.match(/^(?:es\/tu-pueblo|your-town)\/([a-z0-9-]+)$/);
  if (p === '' || p === 'es') np = lang === 'es' ? 'es/' : '';
  else if (tm) np = (lang === 'es' ? 'es/tu-pueblo/' : 'your-town/') + tm[1];
  else { const st = STOPS.find(x => x.slug && (x.slug === p || x.slugEs === p)); if (st) np = lang === 'es' ? st.slugEs : st.slug; }
  if (np !== null && '/' + np !== location.pathname) history.replaceState(null, '', '/' + np + location.search + location.hash.replace(/^#(es|en)$/, ''));
}
setLang(document.documentElement.lang === 'es' ? 'es' : 'en');

// ---------- boot ----------
function boot() {
  $('simp').inert = true;
  if (gl) { try { initGL(); } catch (e) { gl = null; } }
  if (!gl) start2d();
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); if (gl) { gl = null; start2d(); if (window.__ready) size(); } });
  // imagery: small previews of the three opening layers first, then full resolution of those,
  // then previews of the far layers, then everything else at full resolution, one file at a time
  let done = 0, started = false; const NEED = 3;
  LIMG = LAYERS.map(() => null);
  const go = () => { done++; $('lp').textContent = Math.min(100, Math.round(done / NEED * 100)) + '%'; if (!started && done >= NEED) { started = true; ready(); } };
  const put = (k, im) => { LIMG[k] = im; if (gl) loadTex(k, im, LAYERS[k][1]); else add2dLayer(k, im, true); if (started) { r2Key = ''; req(); } };
  const get = src => new Promise(res => { const i = new Image(); i.src = ROOT + src + '.' + EXT; i.decode().then(() => res(i), () => res(null)); });
  const lite = !!(navigator.connection && (navigator.connection.saveData || /(^|-)2g$/.test(navigator.connection.effectiveType || '')));
  webpOK.then(async () => {
    await Promise.all([0, 1, 2].map(async k => { const im = await get('img/lo/' + LAYERS[k][0]); if (im) put(k, im); go(); }));
    loadAreas();
    const far = LAYERS.map((_, k) => k).slice(3);
    const queue = gl ? [[0, 1], ...far.map(k => [k, 0]), [1, 1], [2, 1], ...(lite ? [] : far.map(k => [k, 1]))]
      : [[0, 1], [1, 1], [2, 1], ...far.map(k => [k, 0]), ...(lite ? [] : far.map(k => [k, 1]))];
    // the 2D map does its own pixel work for every layer: the far layers wait for the first scroll, tap or key
    const gate = gl ? null : new Promise(res => { const ev = ['scroll', 'wheel', 'pointerdown', 'touchstart', 'keydown'], open = () => { ev.forEach(e => removeEventListener(e, open)); res(); }; ev.forEach(e => addEventListener(e, open, { passive: true })); });
    for (const [k, hi] of queue) {
      if (gate && k >= 3) await gate;
      const im = await get('img/' + (hi ? '' : 'lo/') + LAYERS[k][0]);
      if (im && (hi || !LIMG[k])) put(k, im);
      if (k === 2 && hi) { if (gate) gate.then(loadMuni); else loadMuni(); }   // the town list waits until the opening map is sharp (and, on the 2D map, for the first scroll)
    }
  });
}
var landing = -1;

$('restart').addEventListener('click', () => { landing = -1; $('restart').hidden = true; document.body.classList.remove('landing'); jump(0); });
function ready() {
  size(); secLabels(); cueText(); $('cue').onclick = () => jump((STOPS[1].a + 0.05) * VH);
  const h = location.hash.slice(1);
  const mt = h.match(/^(es|en)?-?(?:y(\d{4}))?$/);
  if (mt) { if (mt[1]) setLang(mt[1]); if (mt[2]) goYear(+mt[2]); }
  const sm2 = h.match(/^(?:(es|en)-?)?sim(?:-(\d{4}))?$/); if (sm2) { if (sm2[1]) setLang(sm2[1]); if (sm2[2]) { simYear = clamp(+sm2[2], 2026, 7854); $('simr').value = yearToSim(simYear); } const st = STOPS.find(x => x.sim); jump((st.a + 0.3) * VH); }
  const path = decodeURIComponent(location.pathname).replace(/^\/|\/$/g, ''); const pst = path && STOPS.find(x => x.slug === path || x.slugEs === path); if (pst) { if (pst.slugEs === path) setLang('es'); jump((pst.a + 0.05) * VH); }
  const townDeep = /town-\d+$/.test(h) || /^(es\/tu-pueblo|your-town)\//.test(path);
  const tw = h.match(/^(?:(es|en)-?)?town-(\d+)$/); if (tw) { if (tw[1]) setLang(tw[1]); cmpRoute(tw[2], null); }
  const tp = path.match(/^(?:(es)\/tu-pueblo|your-town)\/([a-z0-9-]+)$/); if (tp) { if (tp[1]) setLang('es'); cmpRoute(null, tp[2]); }
  const ms2 = h.match(/^(?:(es|en)-?)?s-([a-z0-9]+)$/); if (ms2) { if (ms2[1]) setLang(ms2[1]); const st = stopById(ms2[2]); if (st) jump((st.a + 0.05) * VH); }
  // arrived on a shared moment rather than the start: offer the beginning
  requestAnimationFrame(() => { if (!townDeep) seenOn = true; frame(); if (cur && cur.u > 2) { landing = cur.u; $('restart').hidden = false; document.body.classList.add('landing'); } });
  document.fonts.ready.then(() => { $('load').classList.add('done'); document.documentElement.classList.remove('booting'); size(); req(); });
  window.__ready = true;
}
window.__t = t; window.__card = card; window.__goYear = goYear; window.__setTheme = setTheme; window.__openSheet = openSheet; window.__STOPS = STOPS; window.__frame = frame;
if (IAB) document.querySelectorAll('a[target=_blank]').forEach(a => a.removeAttribute('target'));
boot();
}

// ---------- consent (live site only: the build adds <meta name="gr-consent"> when Google Analytics is configured) ----------
{
  const on = !!document.querySelector('meta[name="gr-consent"]'), box = document.getElementById('consent'), info = document.getElementById('ck-info'), more = document.getElementById('ck-more');
  const get = () => { try { return localStorage.getItem('gr_consent'); } catch (e) { return null; } };
  const relayout = () => dispatchEvent(new Event('resize'));
  let opener = null;
  const show = ev => {
    opener = ev && ev.currentTarget || null;
    const c = get(), cur = document.getElementById('ck-cur');
    cur.hidden = !c; if (c) cur.textContent = window.__t(c === 'granted' ? 'ck_cur_g' : 'ck_cur_d');
    info.hidden = true; more.setAttribute('aria-expanded', 'false');
    box.hidden = false; document.body.classList.add('ckopen'); relayout();
    if (opener) document.getElementById(c === 'granted' ? 'ck-yes' : 'ck-no').focus();
  };
  const hide = () => { box.hidden = true; document.body.classList.remove('ckopen'); relayout(); if (opener && opener.focus) opener.focus({ preventScroll: true }); opener = null; };
  const set = v => {
    try { localStorage.setItem('gr_consent', v); } catch (e) { }
    if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: v });
    hide();
  };
  document.getElementById('ck-yes').addEventListener('click', () => set('granted'));
  document.getElementById('ck-no').addEventListener('click', () => set('denied'));
  // the full notice opens inside the banner, so nobody has to scroll to the end of the story to read it
  more.addEventListener('click', () => { info.hidden = !info.hidden; more.setAttribute('aria-expanded', String(!info.hidden)); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && !box.hidden && get()) hide(); });
  const st = document.getElementById('ck-settings'), hb = document.getElementById('ckb');
  if (on) { st.hidden = false; hb.hidden = false; st.addEventListener('click', show); hb.addEventListener('click', show); if (!get()) show(); }
  const mail = (document.querySelector('meta[name="gr-contact"]') || {}).content;
  if (mail) { const p = document.getElementById('pv-contact'); p.hidden = false; p.lastChild.href = 'mailto:' + mail; p.lastChild.textContent = mail; const q = document.getElementById('ck-contact'); q.hidden = false; q.lastChild.href = 'mailto:' + mail; q.lastChild.textContent = mail; }
}
