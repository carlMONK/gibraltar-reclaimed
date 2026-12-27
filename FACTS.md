# Fact sheet / Ficha de datos

Every number the site publishes, with its source. Use this, and only this, for press releases, journalist briefings and social copy, so all of them match the site.

Before anything goes out, run `npm run qa:data`. It recomputes every figure from the data and the model.

## The model

- **1901:** 4.856 km². [1901 Census of the British Empire](https://www.tradeshouselibrary.org/uploads/4/7/7/2/47723681/census_of_the_british_empire._1901.pdf#page=140)
- **2026:** 6.8 km². [Gibraltar Statistics Office, key indicators](https://www.gibraltar.gov.gi/statistics/key-indicators)
- **Growth:** +1.944 km², **40%**, about **272 football pitches** of 105 × 68 m. That's one pitch every **5½ months** on average over 125 years.
- **Rate:** 0.27% a year. This is the compound average from 1901 to 2026, ln(6.8 / 4.856) / 125.
- **Projection method:** everything after 2026 is hypothetical. It applies that rate to Gibraltar's area and keeps its shape and position. The year Gibraltar passes a place is the first whole year its projected area is larger.
- **Measurement caveat:** measurements were defined differently over the years, so not every square metre is tied to a documented reclamation.

## History (reported)

| Claim | Figure | Source |
|---|---|---|
| Dockyard, 1894–1906 | about 50 acres (202,343 m², 28 pitches) | [Statesman's Year-Book 1913](https://en.wikisource.org/wiki/Page:Statesman%27s_Year-Book_1913.djvu/221) |
| Runway, 1941–43 | about 50,168 m², 7 pitches, as planned (not a verified completed total) | [Royal Engineers Journal, 1946](https://www.instre.org/wp-content/uploads/1946-September-1.pdf#page=67) |
| Varyl Begg Estate, 1972 | 652 homes; no documented reclaimed area, so no pitch count | [Gibraltar National Museum](https://www.gibmuseum.gi/news/viaduct-reclamation-160) |
| 1989 alone | 273,071 m², 38 pitches; 1981–89 total 325,711 m², 46 pitches | [Government of Gibraltar Annual Report 2006, p.35](https://www.gibraltar.gov.gi/new/sites/default/files/1/15/ANNUAL_REPORT_2006.pdf#page=35) |
| Eastern Beach, Mid Harbour, Eastside, 2005–17 | 114,280 m², 16 pitches; Mid Harbour 34,500 m² and over 500 homes | Annual Report 2006; [Marine Strategy assessment, p.14](https://www.gibraltar.gov.gi/uploads/documents/environment/marine-monitoring/MSFD_Updated_Assessment_Good_Environmental_Status_BGTW_FINAL.pdf#page=14); [Development Plan, p.104](https://www.gibraltar.gov.gi/new/sites/default/files/HMGoG_Documents/Parts_I_%26_II.pdf#page=104); [Hansard, 30 March 2017](https://www.parliament.gi/uploads/contents/hansard/hansard_2017/thursday_30_march_2017_afternoon_session.pdf#page=4) |
| 2022 census (homepage since 24 Dec 2026) | 14,895 of 37,314 residents (40%) live in the Reclamation Areas. The report's Table 5 also prints 14,965 | [Census of Gibraltar 2022](https://www.gibraltar.gov.gi/uploads/statistics/2025/Census/Census%20of%20Gibraltar%202022%20-%20Report.pdf) |
| 2012 census | 13,356 of 31,604 residents (42%) | Marine Strategy assessment, p.14 |
| Planned | Westview 47,000 m² (approved 2026) + Victoria Keys 52,250 m² newly proposed (revised Dec 2026) = 99,250 m², about 14 pitches | Government press releases, [Aug 2026](https://www.gibraltar.gov.gi/press-releases/government-confirms-westside-reclamation-will-be-exclusively-affordable-housing-6272026-12276), [Dec 2026](https://www.gibraltar.gov.gi/press-releases/government-signs-new-agreement-to-deliver-around-300-co-ownership-homes-on-victoria-keys-at-coaling-island-9862026-12685) |

## Today, by area

All municipal areas come from [IGN, municipalities, revised 20 October 2025](https://www.ign.es/resources/ane/Informacion_Geografica_Destacada/IGN_INFOGEO_MUNICIPIOS.html). Comparisons are by area only.

- Spain has **8,132** municipalities.
- **388** of them are smaller than Gibraltar's 6.8 km², among them Mislata (2.03), Portugalete (3.14), Mundaka (4.08) and Tomares (5.22).

## Hypothetical projection

| Year | Moment | Basis |
|---|---|---|
| 2050 | Adds a Vatican City, with room to spare | +0.45 km² vs Vatican City 0.44 km² ([Vatican City State](https://www.vaticanstate.va/en/state-and-government/general-informations/geography.html)); +64 pitches |
| 2126 | Adds a whole Monaco | +2.10 km² vs Monaco 2.08 km² ([Monaco NDC 2025, p.9](https://unfccc.int/sites/default/files/2025-07/NDC_2025_Monaco.pdf#page=9)); +294 pitches |
| 2181 | Bigger than Fuengirola | 10.31 km² (IGN) |
| 2247 | Bigger than Cádiz | 12.30 km² (IGN); 1,113 municipalities smaller |
| 2333 | Outline reaches the centre of La Línea | on the map, not by area; projected area 15.55 km²; 1,598 municipalities smaller |
| 2534 | Bigger than La Línea | 26.67 km² (IGN). IECA gives 19.24 km², which would make it 2413 ([IECA](https://www.juntadeandalucia.es/institutodeestadisticaycartografia/institutodeestadisticaycartografia/sima/ficha.htm?mun=11022)) |
| 3027 | Bigger than Barcelona | 100.68 km² (IGN) |
| 3155 | Bigger than Seville | 142.00 km² (IGN) |
| 3693 | Bigger than Madrid | 605.77 km² (IGN); 8,097 smaller, only 35 bigger |
| 3757 | Outline reaches Ceuta, Africa | on the map |
| 3903 | Outline reaches Morocco, closing the Strait | on the map |
| 4087 | Bigger than every municipality in Spain | Cáceres, the largest, 1,750.23 km² (IGN) |
| 6191 | Bigger than Spain | 505,990 km² ([INE](https://www.ine.es/inebaseweb/pdfDispacher.do?td=155039)) |
| 7297 | Bigger than Europe | 9,948,000 km² ([CIA World Factbook 2023, area rankings](https://www.cia.gov/the-world-factbook/about/archives/2023/field/area-rankings)). **Website only, not for press.** |
| 7854 | Bigger than Asia | 44,568,500 km² (same source). **Website only, not for press.** |

On every projection screen and card, the site labels the moment "Hypothetical projection". It also says whether the comparison is "By area" or "On the map", and states "Illustrative projection, not a geographical prediction". Press copy should keep both distinctions.

## Decisions (signed off 21 December 2026)

1. **IGN for every Spanish municipality.** The methodology states the IECA figure for La Línea (19.24 km², which would make it 2413). For press: "Every comparison uses Spain's national mapping agency, IGN. Andalusia's statistics institute gives La Línea a smaller area, which would bring the date forward to 2413."
2. **Continents stay on the website, out of the press release.** Do not quote "Bigger than Europe" (7297) or "Bigger than Asia" (7854) in press copy. Sources are now cited in the site's methodology: CIA World Factbook (2023) for continents, INE for Spain, IECA for Andalucía, ONS for the UK and Wales.
3. **Europe range.** Sources put Europe at anywhere from 9.9 to 10.5 million km². On this model that moves "Bigger than Europe" anywhere from **7296 to 7317**. The site uses 9,948,000 km² (7297) and says so in the methodology.

---

## En español

- **1901:** 4,856 km². **2026:** 6,8 km². Ha crecido 1,944 km², un **40 %**, el equivalente a **272 campos de fútbol** de 105 × 68 m, uno cada **cinco meses y medio** de media durante 125 años.
- **Tasa:** 0,27 % anual, la media compuesta entre 1901 y 2026. Todo lo posterior a 2026 es una **proyección hipotética** a ese ritmo, manteniendo la forma y la posición de Gibraltar.
- **Hoy, en superficie** (IGN, municipios, revisión del 20 de octubre de 2025): Gibraltar ya es más grande que **388** de los **8.132** municipios de España, entre ellos Mislata, Portugalete, Mundaka y Tomares.
- **Proyección:**
  - 2050, suma un Vaticano y le sobra sitio
  - 2126, un Mónaco entero
  - 2181, Fuengirola
  - 2247, Cádiz
  - 2333, el contorno llega al centro de La Línea (en el mapa)
  - 2534, más grande que La Línea (IGN: 26,67 km²; con los 19,24 km² del IECA sería 2413)
  - 3027, Barcelona
  - 3155, Sevilla
  - 3693, Madrid (solo 35 municipios más grandes)
  - 3757, llega a Ceuta
  - 3903, llega a Marruecos
  - 4087, más grande que todos los municipios (Cáceres, 1750,23 km²)
  - 6191, España (505.990 km², INE)
  - 7297, Europa (solo en la web, no en la nota de prensa)
  - 7854, Asia (solo en la web, no en la nota de prensa)
- Los continentes aparecen en la web pero no en la nota de prensa. Según la fuente, Europa mide entre 9,9 y 10,5 millones de km², lo que situaría ese momento entre 7296 y 7317.
- Cada pantalla y tarjeta de la proyección dice «Proyección hipotética», indica si la comparación es «En superficie» o «En el mapa», y añade «Proyección ilustrativa, no una predicción geográfica».
- Las cifras de la historia y sus fuentes son las de la tabla en inglés.

## Wording rules (27 December 2026)

- The 40% and the 272 pitches are growth in **published area**, not a measure of new land.
- Westview: approved 28 May 2026, site works from 21 September 2026, land not finished. Say **over 2,100 homes**: the November release says 2,162, but its breakdown adds up to 2,164. The government statement of 25 November 2026 (936/2026) also says 2,164.
- Census: the 40% (14,895 of 37,314, 2022) counts people in the **Reclamation Areas** district. Say that, not that they live on former seabed. Always date it.
- 14 pitches: always "planned". 272 pitches: always growth in **reported** area.
- 388 municipalities: published areas, IGN 2025. IGN is the source for the Spanish areas only; Gibraltar's 6.8 km² is from its Statistics Office.
- Victoria Keys: 52,250 m² is new reclamation. The 16,750 m² is land already reclaimed, not an increase on earlier terms.
- Residents: use the 2022 census (40%). The 2012 figure (42%) is history.
- Annual Report 2006: entries for 1981 to 2005 add up to 388,991 m², not the printed 389,031.

## Content pages

The 15 content pages link each figure to its source in the text. `content/gibraltar-reclamation.csv` is the dataset behind the 692,502 m² ledger. Two areas are our own measurements from the 1953 Admiralty chart (runway over water about 120,000 m², land beside the Viaduct about 47,000 m²). They are labelled as estimates and are not in the ledger.
