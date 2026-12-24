# Usage rights and attribution

Every third-party asset the site, the share cards and the preview images use, with its licence, the credit it requires, and whether a commercial digital PR campaign can use it as things stand.

"Commercial" matters here. Several licences allow free use only for non-commercial purposes. An agency campaign that is meant to earn links and coverage should be treated as commercial unless your legal adviser says otherwise. This is a factual summary, not legal advice.

## Summary

**Use: non-commercial.** The site is unbranded and isn't run for any company (confirmed 21 December 2026). On that basis:

| Status | Assets |
|---|---|
| **Clear** | Satellite imagery (credit now also on the map), Gibraltar outline, IGN areas and names, municipal outlines (GISCO terms allow non-commercial use with the © EuroGeographics notice, now on the site and on every town card), all statistics, McBey and Mittelholzer photos, fonts |
| **Risk accepted (site owner, 21 December 2026)** | The two IWM photos. IWM's free licence covers non-commercial, information-led websites, but it also says changing the image needs a commercial licence, and ours are toned blue. Both photos are old enough that Crown copyright has expired, so the risk is low. Options: accept it, show those two untoned, or license them. |
| **One check** | The Australian War Memorial photo P03985.007: confirm its item page says "Copyright expired, public domain". If it says CC BY-NC, the toning point applies to it too. |

If the site ever becomes commercial (branded, sponsored, or used to sell anything), GISCO and IWM both need licences. `tools/ign-outlines.py` swaps the outlines to IGN's commercially usable boundaries.

## Imagery and maps

| Asset | Used in | Licence | Commercial use | Required credit | Status |
|---|---|---|---|---|---|
| **Sentinel-2 cloudless 2016**, EOX IT Services (all map layers) | Story maps, milestone cards and previews | CC BY 4.0 (the 2016 release only; 2018 onwards is CC BY-NC-SA) | Yes | "Sentinel-2 cloudless - https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017)", with the link, "displayed legibly and in proximity to the usage" | Clear. Full credit with links is in the methodology. The cards carry a short credit ("Imagery: EOX Sentinel-2 cloudless, CC BY 4.0"). **Gap:** there is no credit on the map itself while you scroll. See action 3. |
| **Gibraltar outline**, geoBoundaries 2021 (GIB ADM0) | Every map and card | CC BY 4.0 (derived from Sentinel-2 land cover) | Yes | "geoBoundaries" (Runfola et al.), licence | Clear. Credited. |
| **Municipal outlines**, Eurostat GISCO LAU 2024 | Compare panel, league tables, town cards, town preview images | Eurostat GISCO terms: **"the data will not be used for commercial purposes"**; notice "© EuroGeographics for the administrative boundaries" must be visible | **No**, without a EuroGeographics commercial licence | "© EuroGeographics for the administrative boundaries" | **Blocked.** Notice now added to the methodology, but the non-commercial condition remains. Fix: replace with IGN's own boundaries (CC BY 4.0), see action 1. |
| **Municipal areas and names**, IGN (municipalities file, 20 October 2025) | Every Spanish comparison | IGN licence, CC BY 4.0 compatible (Orden FOM/2807/2015) | Yes | "CC BY 4.0 ign.es" plus the product name | Clear. Credit updated to IGN's wording. |

## Photographs

| Photo | Source | Licence | Commercial use | Status |
|---|---|---|---|---|
| North Front before the airfield (a1914) | Royal Aircraft Establishment / IWM RAE-O 651 | **IWM Non-Commercial Licence**: low-resolution, non-commercial use only, credit "Image: IWM (RAE-O 651)", and image manipulation needs a commercial licence | No (and the photo is toned blue, which counts as manipulation) | **Licence from IWM Image and Film Licensing, or replace.** |
| 1928 aerial view (a1928) | Walter Mittelholzer / ETH-Bibliothek Zürich, LBS_MH02-05-0035 | Public domain. Mittelholzer died in 1937; ETH released the image through its own archive and Wikimedia Commons. | Yes | Clear. Credit kept, as ETH asks. |
| Runway construction (a1941) | Lt G. W. Dallison / IWM GM 121 | Crown copyright on UK official photographs from this period has expired, but IWM's own copy comes with the IWM Non-Commercial Licence. | Unclear if taken from IWM's site. Yes if taken from a public-domain copy (e.g. Wikimedia Commons). | **Confirm where our file came from.** If IWM's site, licence it or swap for the public-domain copy. |
| 1943 view (a1943) | Australian War Memorial P03985.007 | AWM marks each item either "Copyright expired, public domain" or "© AWM, CC BY-NC" | Depends on the marking | **Check the item page.** If CC BY-NC, licence from AWM or replace. |
| 2014 view (a2014) | M McBey, Flickr | CC BY 2.0 | Yes | Clear. Credit, licence link and "toned blue" (changes made) are all in the methodology. |

## Statistics and figures

Facts and figures aren't copyright works in themselves. Sources are credited in the methodology and in `FACTS.md`.

| Figure | Source | Terms |
|---|---|---|
| Gibraltar 1901 and 2026 areas, reclamation history | Census 1901; Statistics Office; Government of Gibraltar, Hansard, Gibraltar National Museum and others (see `FACTS.md`) | Credited per screen |
| UK and Wales | ONS Standard Area Measurements 2024 | Open Government Licence v3.0; "Contains OS data © Crown copyright and database right 2024" (now in the methodology) |
| Spain | INE | Free reuse with source cited |
| Andalucía, La Línea (IECA figure) | IECA | Free reuse with source cited |
| Continents | CIA World Factbook (2023 archive), area rankings | US Government work, public domain |
| Vatican City, Monaco | Vatican City State; Government of Monaco (NDC 2025) | Facts, credited |

## Content page images

| Image | Licence and credit (shown on the page) | Source |
|---|---|---|
| dock | Photo: US Navy, public domain. Cropped. | https://commons.wikimedia.org/wiki/File:View_of_Gibraltar_harbour_in_early_1909.jpg |
| before | Photo: US Navy, public domain. | https://commons.wikimedia.org/wiki/File:View_of_Gibraltar_harbour_c1951.jpg |
| after | Photo: Thomas Dahlstrøm Nielsen, CC BY 4.0. Cropped. | https://commons.wikimedia.org/wiki/File:Gibraltar_Harbour,_north,_September_2024.jpg |
| keys | Photo: Olaf Tausch, CC BY 3.0. Cropped. | https://commons.wikimedia.org/wiki/File:Gibraltar_Harbour_01.jpg |
| chart | Chart: UK Hydrographic Office, public domain. Detail. | https://commons.wikimedia.org/wiki/File:Admiralty_Chart_No_144_Gibraltar,_Published_1953.jpg |
| viaduct | Chart: UK Hydrographic Office, public domain. Detail, enlarged. | https://commons.wikimedia.org/wiki/File:Admiralty_Chart_No_144_Gibraltar,_Published_1953.jpg |
| map | Sentinel-2 cloudless by EOX, 2016, CC BY 4.0 | https://s2maps.eu |

## Fonts and code

| Asset | Licence | Status |
|---|---|---|
| IBM Plex Sans Condensed and IBM Plex Mono (site, self-hosted in `fonts/`) | SIL Open Font License 1.1. IBM's own unmodified Latin1 and Pi subset files from `@ibm/plex-sans-condensed` 3.0.0 and `@ibm/plex-mono` 2.5.0, licence text in `fonts/OFL.txt`. Unmodified, so the Reserved Font Name "Plex" can stay | Clear |
| IBM Plex Sans Condensed (bundled in the preview-image function) | SIL OFL 1.1. Official unmodified files from `@ibm/plex-sans-condensed` 3.0.0; licence text shipped alongside in `api/_lib/fonts/OFL.txt`. | Clear |
| `@napi-rs/canvas`, `terser`, `marked` | MIT, BSD-2-Clause, MIT | Clear |

## Actions before launch

1. ~~IWM toning point~~: risk accepted.
2. Check the AWM item's copyright marking.
