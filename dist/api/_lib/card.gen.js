// GENERATED from app.js by scripts/extract-card.js. Do not edit by hand.
'use strict';
let lang = 'en'; const theme = 'c';
const loc = () => lang === 'es' ? 'es-ES' : 'en-GB';
const RATE = 0.0026932853413011073;          // ln(6.8/4.85622770688)/125
const AREA = y => 6.8 * Math.exp(RATE * (y - 2026));
const SCALE = y => Math.exp(RATE * (y - 2026) / 2);
const HULL = [[-1315.28,1350.03],[-1295.25,1171.17],[-15.36,-2440.07],[43.29,-2533.12],[118.41,-2605.65],[295.61,-2674.0],[339.68,-2665.0],[445.07,-2588.59],[686.29,-1838.97],[698.13,-1784.25],[787.13,-1161.37],[813.79,-946.03],[1013.87,995.74],[942.04,1942.69],[-118.14,1820.36],[-622.37,1720.12],[-796.3,1666.67],[-1303.4,1481.37]].map(p => [p[0] / 1000, p[1] / 1000]);
const BASE = 'https://gibraltarreclaimed.com/';
const T = {
  en: {
    q: 'What if Gibraltar never stopped growing?', q_title: 'Gibraltar Reclaimed: what if it never stopped growing?', meta_d: 'On paper, Gibraltar is 40% bigger than it was in 1901. See how it made more room for itself, and what might happen if its growth never stopped.',
    q_html: 'What if Gibraltar never stopped <em>growing?</em>',
    hook_p: 'On paper, it has grown by <b>40%</b> since 1901.', cue: 'Scroll to begin', cue_t: 'Swipe up to begin', illus: 'Illustrative projection, not a geographical prediction', illus_short: 'Illustrative, not a geographical prediction', sim_drag: 'Drag to pick a year',
    card_t_yes: n => `Gibraltar is already bigger than ${n}, by area.`, card_t_not: n => `Gibraltar, bigger than ${n} by area. Eventually.`, card_a_yes: 'Areas from Spain’s national mapping agency (IGN). Real data, 2026.', card_a_not: 'Areas from Spain’s national mapping agency (IGN). Projected at Gibraltar’s average growth since 1901: 0.27% a year.', year: 'Year', existing: 'Existing', proposed: 'Hypothetical', lg_lab: 'Spanish municipalities smaller than Gibraltar, by area', u_more: 'more football pitches than today', more: 'More', sim_year: 'year', sim_muni: 'Spanish municipalities smaller', sim_slider: 'Projected year', sim_q: 'Search any Spanish municipality', sim_go: 'Show that year', sim_share: 'Share this projection', sim_next: 'Next', sim_none: 'No match', months: '5½ months',
    card_ao_yes: 'Areas: Spain’s IGN. Real data, 2026.', card_ao_not: 'Areas: Spain’s IGN. Projected at 0.27% a year.',
    sim_already: (n, a) => `Gibraltar is <b>already bigger</b> than ${n} (${a} km²).`, sim_will: (n, a, y) => `Gibraltar would be bigger than ${n} (${a} km²) in <b>${y}</b>. By area, not by reaching it.`,
    sim_st: (y, a, n) => n === '0' ? `If Gibraltar never stopped growing, by ${y} it would be ${a} km².` : `If Gibraltar never stopped growing, by ${y} it would be ${a} km², bigger than ${n} Spanish municipalities.`, sim_card: (a, n) => n === '0' ? `${a} km².` : `${a} km². Bigger than ${n} Spanish municipalities.`,
    cmp_btn: 'Compare Gibraltar', cmp_h: 'Compare Gibraltar', cmp_q: 'Any Spanish municipality', cmp_share: 'Share this result', cmp_go: 'Show me that year', cmp_close: 'Close',
    cmp_note: 'By area, using IGN figures. Matching a town in size is not the same as reaching it.',
    cmp_yes: (n, a) => `Gibraltar is <b>already bigger</b> than ${n}.<span>${n}: ${a} km². Gibraltar: 6.8 km².</span>`,
    cmp_not: (n, a, y) => `Not yet. ${n} is ${a} km².<span>At its historical rate, Gibraltar would be bigger by <b>${y}</b>.</span>`,
    cmp_sh_yes: n => `Gibraltar is already bigger than ${n}. By area.`, cmp_sh_not: (n, y) => `Gibraltar isn’t bigger than ${n}. Yet. At its historical rate, it would be by ${y}.`,
    cmp_c_yes: n => `Already bigger than ${n}.`, cmp_c_not: n => `Bigger than ${n}. Eventually.`,
    cmp_a_yes: (n, a) => `By area, IGN. Gibraltar 6.8 km², ${n} ${a} km².`, cmp_a_not: (n, a) => `By area, IGN. ${n} ${a} km². Projected at 0.27% a year.`, cmp_big_yes: 'Yes', cmp_now: 'Gibraltar today',
    skip: 'Read the story as text', sec_hist: 'History', sec_today: 'Today', sec_future: 'Future', sec_sim: 'Simulator', sec_go: n => `Go to ${n}`,
    cmp_lbl: 'Search Spanish municipalities', cmp_list: 'Municipalities', cmp_try: 'Try', cmp_new: 'Compare another', cmp_loading: 'Loading 8,132 municipalities…',
    cmp_none: q => `No Spanish municipality matches “${q}”. Check the spelling, or try part of the name.`, cmp_n: n => n === 1 ? '1 match' : `${n} closest matches`,
    cmp_r_yes: 'Already smaller', cmp_r_in: y => `In ${y}`,
    cmp_yes_h: n => `Gibraltar is already bigger than ${n}.`, cmp_not_h: (n, y) => `Not yet. Gibraltar would pass ${n} in ${y}.`,
    cmp_yes_s: (n, a) => `By area: ${n} is ${a} km², Gibraltar 6.8 km².`, cmp_not_s: (n, a) => `${n} is ${a} km². The year assumes Gibraltar keeps growing 0.27% a year.`,
    dl: 'Save image', dl_hint: 'Press and hold the card to save it.', start_over: 'Start from 1901', eb_hyp: 'Hypothetical projection',
    hyp: 'Hypothetical', hyp_tag: 'Hypothetical projection', proj_area: a => `Projected area: ${a} km²`, src_h: 'Sources & methodology', big272: 'football pitches', leg1901: '1901: 4.86 km²', leg2026: '2026: 6.8 km²', hyp_sub: '', ppp: 'Planning permission pending.', u_pitch: 'football pitches', u_since: 'football pitches since 1901', u_gib: 'Gibraltars', u_wales: 'Wales', u_europe: 'Europes', u1_gib: 'Gibraltar', u1_wales: 'Wales', u1_europe: 'Europe', pitches_since: n => `<b>${n}</b> football pitches since 1901`, pitch_word: 'pitches', nosize: 'size not confirmed', told_n: (n, w) => `<b>${n}</b> ${n === 1 ? 'person has' : 'people have'} ${w}`,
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
    sum1: 'Read the whole timeline', sum2: 'How the projection works', sum3: 'Data and image credits', ck_text: 'Can we count your visit with Google Analytics? It sets cookies only if you accept.', ck_yes: 'Accept analytics', ck_no: 'Reject analytics', ck_more: 'How we use analytics', pv_h: 'Privacy and cookies', pv_p: 'This site sets no cookies of its own. It keeps one thing on your device: your cookie choice, saved in your browser’s local storage so we don’t ask again. It is never sent anywhere. Google Tag Manager loads on every visit. If you accept analytics, Google Analytics sets cookies (_ga and _ga_…, kept for up to two years) to count visits and to see which parts of the story are read, which towns are compared and what is shared. If you reject, or until you choose, no analytics cookies are set and no identifier is stored. Google Analytics still receives cookieless signals: that a page was viewed or a button used, the page address, your browser and device type, and your IP address, which Google uses to estimate your country and says it does not store. These signals can’t be linked from one visit to the next; Google may use them to estimate total visits. What you type in a search never leaves your device; only its length, and the town you pick, are counted. Change your choice at any time with the Cookies button at the top of the page.', pv_contact: 'Questions about privacy: ', ck_settings: 'Change cookie settings', ck_short: 'Cookies', ck_cur_g: 'You accepted analytics. You can change that here.', ck_cur_d: 'You rejected analytics. You can change that here.', a_lang: 'Language', a_wa: 'Send on WhatsApp', a_fb: 'Share on Facebook', a_x: 'Share on X', a_cp: 'Copy link', a_close: 'Close', a_fmt: 'Card format', a_sim: 'Growth simulator', a_intro: 'Introduction', a_dock: 'Timeline and sharing', a_secs: 'Sections', a_year: 'Year', htag: 'Hypothetical', cmp_fig_load: 'Loading outline…', imcred: 'Imagery: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">s2maps.eu</a> by EOX', card_bnd: 'Boundaries: © EuroGeographics', cr_privacy: 'Privacy: visits are counted with Plausible Analytics, which sets no cookies and collects no personal data. Searches are counted by length only, never by what was typed.', cr_land: 'Land area: 1901 Census of the British Empire; UN ST/TRI/SER.A/19 (1960); Statistics Office key indicators (2026).', cr_recl: 'Reclamation: Annual Report 2006 p.35; Statesman’s Year-Book 1913; Royal Engineers Journal 1946; Ministry for Heritage; Marine Strategy assessment; Gibraltar Development Plan; North Mole environmental statement; Hansard 30 March 2017; Government press releases April 2019, August 2026 and December 2026. Each history screen links its own sources.', cr_vb: 'Varyl Begg Estate: 652 homes, Gibraltar National Museum. No documented reclaimed area, so no pitch count.', cr_muni: 'Municipal areas: Instituto Geográfico Nacional (IGN), municipalities file revised 20 October 2025 (CC BY 4.0 ign.es), used for every Spanish comparison. La Línea: IGN gives 26.67 km², Andalusia’s statistics institute (IECA) gives 19.24 km². On the IECA figure, Gibraltar would pass it in 2413 instead of 2534. Municipal outlines: Eurostat GISCO LAU 2024, simplified. Administrative boundaries: © EuroGeographics.', cr_areas: 'Other areas: Vatican City, Vatican City State, about 0.44 km². Monaco, Government of Monaco, 2.08 km² (NDC 2025). UK 242,742.54 km² and Wales 20,736.74 km², ONS Standard Area Measurements 2024 (Open Government Licence v3.0; contains OS data © Crown copyright and database right 2024). Andalucía, IECA, 87,597 km². Spain, INE, 505,990 km². Continents, CIA World Factbook (2023), area rankings: Asia 44,568,500 km², Africa 30,065,000, North America 24,473,000, South America 17,819,000, Antarctica 14,200,000, Europe 9,948,000, Australia 7,741,220. Continent sizes depend on where the borders are drawn: Europe is given anywhere from 9.9 to 10.5 million km², which would put “Bigger than Europe” anywhere from 7296 to 7317.', cr_sat: 'Satellite: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">https://s2maps.eu</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Colour graded and reprojected.', cr_outline: 'Gibraltar outline: geoBoundaries 2021 (Runfola et al.), CC BY 4.0, simplified.', cr_photos: 'Photos: Royal Aircraft Establishment / IWM RAE-O 651; Walter Mittelholzer / ETH-Bibliothek Zürich, LBS_MH02-05-0035, public domain; Lt G. W. Dallison / IWM GM 121; Australian War Memorial P03985.007; M McBey, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>. Toned blue.',
    method_p: 'Area follows A(y) = 6.8 × exp[ln(6.8 / 4.856) × (y − 2026) / 125] km², about 0.27% a year, doubling every 257 years. The shape is a simplified outline of the 2021 geoBoundaries border, fixed at 36.135°N 5.35°W on an equal-area grid and scaled evenly. A town counts as reached when the outline first covers its centre point. Size comparisons use IGN municipal areas. An outline touching another coast does not mean the sea between would actually close. Dates are indicative.',
    proto_note: 'Everything after 2026 is a hypothetical projection, not a forecast.',
    town_already: n => `Gibraltar is <b>already bigger</b> than ${n}.`, town_year: (n, y) => `Gibraltar would match ${n} by area in <b>${y}</b>.`,
    town_share_already: n => `Gibraltar is already bigger than ${n}.`, town_share_year: (n, y) => `Gibraltar could be bigger than ${n} by ${y}.`,
    town_head_already: n => `Already bigger than ${n}`, town_head_year: (n, y) => `${y}: bigger than ${n}`,
    strip_model: 'HYPOTHETICAL PROJECTION', strip_real: 'REAL DATA',
    card_area: a => `Projected area: ${a} km²`, card_l0: 'Spanish municipalities smaller than Gibraltar. Including Mislata.', card_l0a: 'By area, IGN. Gibraltar 6.8 km², Mislata 2.03 km².', card_real_area: '4.86 km² in 1901. 6.8 km² in 2026.', card_real_line: 'On paper, Gibraltar has grown 40% since 1901.',
    stamp1: 'PLANNING', stamp2: 'PERMISSION PENDING', imagery: 'Imagery: EOX Sentinel-2 cloudless, CC BY 4.0', projection: ' (projection)', loading: 'Loading satellite imagery'
  },
  es: {
    q: '¿Y si Gibraltar no dejara de crecer?', q_title: 'Gibraltar Reclaimed: ¿y si no dejara de crecer?', meta_d: 'Sobre el papel, Gibraltar ya es un 40 % más grande que en 1901. Descubre cómo le ganó espacio al mar y qué podría pasar si nunca dejara de crecer.',
    q_html: '¿Y si Gibraltar no dejara de <em>crecer?</em>',
    hook_p: 'Sobre el papel, ha crecido un <b>40 %</b> desde 1901.', cue: 'Desliza para empezar', cue_t: 'Desliza hacia arriba para empezar', illus: 'Proyección ilustrativa, no una predicción geográfica', illus_short: 'Ilustrativa, no una predicción geográfica', sim_drag: 'Arrastra para elegir un año',
    card_t_yes: n => `Gibraltar ya es más grande que ${n} en superficie.`, card_t_not: n => `Gibraltar, más grande que ${n} en superficie. Algún día.`, card_a_yes: 'Superficies del Instituto Geográfico Nacional (IGN). Dato real, 2026.', card_a_not: 'Superficies del Instituto Geográfico Nacional (IGN). Proyección al crecimiento medio de Gibraltar desde 1901: 0,27 % al año.', year: 'Año', existing: 'Estado actual', proposed: 'Hipotético', lg_lab: 'municipios españoles más pequeños que Gibraltar, en superficie', u_more: 'campos de fútbol más que hoy', more: 'Más', sim_year: 'año', sim_muni: 'municipios españoles más pequeños', sim_slider: 'Año proyectado', sim_q: 'Busca cualquier municipio español', sim_go: 'Ver ese año', sim_share: 'Compartir esta proyección', sim_next: 'Siguiente', sim_none: 'Sin resultados', months: '5½ meses',
    card_ao_yes: 'Superficies: IGN. Dato real, 2026.', card_ao_not: 'Superficies: IGN. Proyección al 0,27 % anual.',
    sim_already: (n, a) => `Gibraltar <b>ya es más grande</b> que ${n} (${a} km²).`, sim_will: (n, a, y) => `Gibraltar sería más grande que ${n} (${a} km²) en <b>${y}</b>. En superficie, no porque llegue hasta allí.`,
    sim_st: (y, a, n) => n === '0' ? `Si Gibraltar no dejara de crecer, en ${y} mediría ${a} km².` : `Si Gibraltar no dejara de crecer, en ${y} mediría ${a} km² y sería más grande que ${n} municipios españoles.`, sim_card: (a, n) => n === '0' ? `${a} km².` : `${a} km². Más grande que ${n} municipios españoles.`,
    cmp_btn: 'Compara Gibraltar', cmp_h: 'Compara Gibraltar', cmp_q: 'Cualquier municipio español', cmp_share: 'Compartir el resultado', cmp_go: 'Ver ese año', cmp_close: 'Cerrar',
    cmp_note: 'Solo superficie, con datos del IGN. Igualar el tamaño de un municipio no es llegar a él.',
    cmp_yes: (n, a) => `Gibraltar <b>ya es más grande</b> que ${n}.<span>${n}: ${a} km². Gibraltar: 6,8 km².</span>`,
    cmp_not: (n, a, y) => `Todavía no. ${n} mide ${a} km².<span>A su ritmo histórico, Gibraltar lo superaría en <b>${y}</b>.</span>`,
    cmp_sh_yes: n => `Gibraltar ya es más grande que ${n}. En superficie.`, cmp_sh_not: (n, y) => `Gibraltar todavía no es más grande que ${n}. A su ritmo histórico, lo sería en ${y}.`,
    cmp_c_yes: n => `Ya es más grande que ${n}.`, cmp_c_not: n => `Más grande que ${n}. Algún día.`,
    cmp_a_yes: (n, a) => `En superficie, IGN. Gibraltar 6,8 km², ${n} ${a} km².`, cmp_a_not: (n, a) => `En superficie, IGN. ${n} ${a} km². Proyección al 0,27 % anual.`, cmp_big_yes: 'Sí', cmp_now: 'Gibraltar hoy',
    skip: 'Leer la historia como texto', sec_hist: 'Historia', sec_today: 'Hoy', sec_future: 'Futuro', sec_sim: 'Simulador', sec_go: n => `Ir a ${n}`,
    cmp_lbl: 'Buscar municipios españoles', cmp_list: 'Municipios', cmp_try: 'Prueba', cmp_new: 'Comparar otro', cmp_loading: 'Cargando 8.132 municipios…',
    cmp_none: q => `Ningún municipio español coincide con «${q}». Revisa cómo se escribe o prueba con parte del nombre.`, cmp_n: n => n === 1 ? '1 resultado' : `${n} resultados más cercanos`,
    cmp_r_yes: 'Ya más pequeño', cmp_r_in: y => `En ${y}`,
    cmp_yes_h: n => `Gibraltar ya es más grande que ${n}.`, cmp_not_h: (n, y) => `Todavía no. Gibraltar superaría a ${n} en ${y}.`,
    cmp_yes_s: (n, a) => `En superficie: ${n} mide ${a} km² y Gibraltar 6,8 km².`, cmp_not_s: (n, a) => `${n} mide ${a} km². El año supone que Gibraltar sigue creciendo un 0,27 % al año.`,
    dl: 'Guardar imagen', dl_hint: 'Mantén pulsada la tarjeta para guardarla.', start_over: 'Empezar en 1901', eb_hyp: 'Proyección hipotética',
    hyp: 'Hipotético', hyp_tag: 'Proyección hipotética', proj_area: a => `Área proyectada: ${a} km²`, src_h: 'Fuentes y metodología', big272: 'campos de fútbol', leg1901: '1901: 4,86 km²', leg2026: '2026: 6,8 km²', hyp_sub: '', ppp: 'Pendiente de licencia de obras.', u_pitch: 'campos de fútbol', u_since: 'campos de fútbol desde 1901', u_gib: 'Gibraltares', u_wales: 'Andalucías', u_europe: 'Europas', u1_gib: 'Gibraltar', u1_wales: 'Andalucía', u1_europe: 'Europa', pitches_since: n => `<b>${n}</b> campos de fútbol desde 1901`, pitch_word: 'campos', nosize: 'superficie sin confirmar', told_n: (n, w) => `<b>${n}</b> ${n === 1 ? 'persona ha' : 'personas han'} ${w}`,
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
    sum1: 'Leer toda la cronología', sum2: 'Cómo funciona la proyección', sum3: 'Créditos de datos e imágenes', ck_text: '¿Podemos contar tu visita con Google Analytics? Solo usa cookies si aceptas.', ck_yes: 'Aceptar analítica', ck_no: 'Rechazar analítica', ck_more: 'Cómo usamos la analítica', pv_h: 'Privacidad y cookies', pv_p: 'Esta web no usa cookies propias. Guarda una sola cosa en tu dispositivo: tu elección sobre las cookies, en el almacenamiento local del navegador, para no volver a preguntarte. Nunca se envía a ninguna parte. Google Tag Manager se carga en todas las visitas. Si aceptas la analítica, Google Analytics usa cookies (_ga y _ga_…, que duran hasta dos años) para contar las visitas y saber qué partes de la historia se leen, qué municipios se comparan y qué se comparte. Si la rechazas, o mientras no elijas, no se usan cookies de analítica ni se guarda ningún identificador. Google Analytics sigue recibiendo señales sin cookies: que se ha visto una página o pulsado un botón, la dirección de la página, el tipo de navegador y dispositivo, y tu dirección IP, que Google usa para estimar tu país y dice que no guarda. Estas señales no se pueden relacionar de una visita a otra; Google puede usarlas para estimar el total de visitas. Lo que escribes en una búsqueda nunca sale de tu dispositivo; solo se cuenta su longitud y el municipio que eliges. Puedes cambiar tu elección cuando quieras con el botón Cookies, arriba de la página.', pv_contact: 'Consultas sobre privacidad: ', ck_settings: 'Cambiar la configuración de cookies', ck_short: 'Cookies', ck_cur_g: 'Aceptaste la analítica. Puedes cambiarlo aquí.', ck_cur_d: 'Rechazaste la analítica. Puedes cambiarlo aquí.', a_lang: 'Idioma', a_wa: 'Enviar por WhatsApp', a_fb: 'Compartir en Facebook', a_x: 'Compartir en X', a_cp: 'Copiar enlace', a_close: 'Cerrar', a_fmt: 'Formato de la tarjeta', a_sim: 'Simulador de crecimiento', a_intro: 'Introducción', a_dock: 'Cronología y compartir', a_secs: 'Secciones', a_year: 'Año', htag: 'Hipotético', cmp_fig_load: 'Cargando el contorno…', imcred: 'Imágenes: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">s2maps.eu</a> de EOX', card_bnd: 'Límites: © EuroGeographics', cr_privacy: 'Privacidad: las visitas se cuentan con Plausible Analytics, que no usa cookies ni recoge datos personales. De las búsquedas solo se cuenta la longitud, nunca lo que se escribe.', cr_land: 'Superficie: Censo del Imperio británico de 1901; ONU ST/TRI/SER.A/19 (1960); indicadores clave de la Oficina de Estadística de Gibraltar (2026).', cr_recl: 'Terrenos ganados al mar: Informe Anual 2006, p. 35; Statesman’s Year-Book 1913; Royal Engineers Journal 1946; Ministerio de Patrimonio; evaluación de la Estrategia Marina; Plan de Desarrollo de Gibraltar; declaración ambiental de North Mole; Hansard, 30 de marzo de 2017; notas de prensa del Gobierno de abril de 2019, agosto de 2026 y diciembre de 2026. Cada pantalla histórica enlaza sus propias fuentes.', cr_vb: 'Varyl Begg Estate: 652 viviendas, Museo Nacional de Gibraltar. No hay una superficie ganada documentada, así que no hay recuento en campos de fútbol.', cr_muni: 'Superficies municipales: Instituto Geográfico Nacional (IGN), fichero de municipios revisado el 20 de octubre de 2025 (CC BY 4.0 ign.es), usado en todas las comparaciones con España. La Línea: el IGN da 26,67 km² y el Instituto de Estadística y Cartografía de Andalucía (IECA), 19,24 km². Con la cifra del IECA, Gibraltar la superaría en 2413 en lugar de 2534. Contornos municipales: Eurostat GISCO LAU 2024, simplificados. Límites administrativos: © EuroGeographics.', cr_areas: 'Otras superficies: Ciudad del Vaticano, Estado de la Ciudad del Vaticano, unos 0,44 km². Mónaco, Gobierno de Mónaco, 2,08 km² (NDC 2025). Reino Unido 242.742,54 km² y Gales 20.736,74 km², ONS Standard Area Measurements 2024 (Open Government Licence v3.0; contiene datos de OS © Crown copyright and database right 2024). Andalucía, IECA, 87.597 km². España, INE, 505.990 km². Continentes, CIA World Factbook (2023), clasificación por superficie: Asia 44.568.500 km², África 30.065.000, Norteamérica 24.473.000, Sudamérica 17.819.000, Antártida 14.200.000, Europa 9.948.000, Australia 7.741.220. El tamaño de un continente depende de dónde se trace la frontera: según la fuente, Europa mide entre 9,9 y 10,5 millones de km², lo que situaría el momento «más grande que Europa» entre 7296 y 7317.', cr_sat: 'Satélite: Sentinel-2 cloudless – <a href="https://s2maps.eu" target="_blank" rel="noopener">https://s2maps.eu</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>. Color corregido y reproyectado.', cr_outline: 'Contorno de Gibraltar: geoBoundaries 2021 (Runfola et al.), CC BY 4.0, simplificado.', cr_photos: 'Fotos: Royal Aircraft Establishment / IWM RAE-O 651; Walter Mittelholzer / ETH-Bibliothek Zürich, LBS_MH02-05-0035, dominio público; Lt G. W. Dallison / IWM GM 121; Australian War Memorial P03985.007; M McBey, <a href="https://creativecommons.org/licenses/by/2.0/deed.es" target="_blank" rel="noopener">CC BY 2.0</a>. Virados a azul.',
    method_p: 'La superficie sigue A(y) = 6,8 × exp[ln(6,8 / 4,856) × (y − 2026) / 125] km², un 0,27 % al año, y se duplica cada 257 años. La forma es un contorno simplificado de la frontera de geoBoundaries 2021, fijado en 36,135°N 5,35°O sobre una cuadrícula de áreas iguales y escalado de forma uniforme. Un municipio cuenta como alcanzado cuando el contorno cubre su punto central. Las comparaciones de tamaño usan las superficies municipales del IGN. Que el contorno toque otra costa no significa que el mar entre ambas llegara a cerrarse. Las fechas son orientativas.',
    proto_note: 'Todo lo posterior a 2026 es una proyección hipotética, no una previsión.',
    town_already: n => `Gibraltar <b>ya es más grande</b> que ${n}.`, town_year: (n, y) => `Gibraltar igualaría a ${n} en superficie en <b>${y}</b>.`,
    town_share_already: n => `Gibraltar ya es más grande que ${n}.`, town_share_year: (n, y) => `Gibraltar podría superar a ${n} en ${y}.`,
    town_head_already: n => `Ya es más grande que ${n}`, town_head_year: (n, y) => `${y}: más grande que ${n}`,
    strip_model: 'PROYECCIÓN HIPOTÉTICA', strip_real: 'DATO REAL',
    card_area: a => `Área proyectada: ${a} km²`, card_l0: 'municipios españoles más pequeños que Gibraltar. Mislata incluido.', card_l0a: 'En superficie, IGN. Gibraltar 6,8 km², Mislata 2,03 km².', card_real_area: '4,86 km² en 1901. 6,8 km² en 2026.', card_real_line: 'Sobre el papel, Gibraltar ha crecido un 40 % desde 1901.',
    stamp1: 'PENDIENTE DE', stamp2: 'LICENCIA DE OBRAS', imagery: 'Imágenes: EOX Sentinel-2 cloudless, CC BY 4.0', projection: ' (proyección)', loading: 'Cargando imágenes de satélite'
  }
};
const t = k => T[lang][k] ?? T.en[k];
const yearFor = a => Math.ceil(2026 + Math.log(a / 6.8) / RATE);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gibRing = y => { const k = SCALE(y); return HULL.map(([x, yy]) => [x * k, yy * k]); };
function drawRing(ctx, ring, cx, cy, sc) { ctx.beginPath(); ring.forEach(([x, y], i) => { const X = cx + x * sc, Y = cy - y * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); }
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
const FONTS = { a: ['"Instrument Serif"', '"Inter Tight"', 'italic '], b: ['"Archivo"', '"Archivo"', ''], c: ['"IBM Plex Sans Condensed"', '"IBM Plex Sans Condensed"', ''] };
function wrap(ctx, text, maxW) { const w = text.split(' '); const lines = []; let l = ''; for (const x of w) { const t = l ? l + ' ' + x : x; if (ctx.measureText(t).width > maxW && l) { lines.push(l); l = x; } else l = t; } if (l) lines.push(l); return lines; }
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
const link = m => BASE + (lang === 'es' ? m.slugEs : m.slug);
module.exports = { setLang: l => { lang = l; }, townCard, yearFor, AREA, RATE, t: k => t(k) };
