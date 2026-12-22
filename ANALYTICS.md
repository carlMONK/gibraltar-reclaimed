# Analytics: GA4 through Google Tag Manager

The site pushes its own events to `window.dataLayer` as `{ event: 'gr_<name>', ...params }`. Tag Manager container **GTM-WJW98F7D** picks them up and sends them to GA4. The container is already in the build (`config.json`). What's left is configured in Tag Manager and GA4, not in the code.

No search text, IP data or personal data is pushed. Town searches report only the query length and the number of results.

## Consent

GA4 sets cookies, so the site asks first. The build sets Google Consent Mode to denied before Tag Manager loads. The site's own banner (EN and ES, equal "Accept analytics" and "Reject analytics" buttons) updates `analytics_storage` to granted only when someone accepts. The choice is remembered on the device, and the Cookies button in the top bar reopens the banner from any screen. People who reject send cookieless pings only. Details in `PRIVACY.md`.

## Setting up Tag Manager and GA4

Your GA4 property is `G-MXC7KGKWYC`. Its Google tag is already in container GTM-WJW98F7D: page views were seen arriving on 22 December 2026, in cookieless mode before consent. So only the site's own events need adding:

1. In Tag Manager, go to Admin › Import Container and choose `analytics/gtm-events-only-import.json`:
   - Workspace: existing (Default Workspace)
   - Option: **Merge**, then **Rename conflicting**
2. Press **Submit**, then **Publish**.

The measurement ID is already filled in. Don't import `gtm-container-import.json` into this container: it carries a second Google tag and every page view would count twice. That file is only for a fresh, empty container.

The import adds:

- (full file only) **Google tag - GA4**, firing on Initialization - All Pages.
- **GA4 event - site events**, firing on every `gr_*` event. It sends the event name without the prefix (`share`, `story_screen` …) and the parameters below.
- **One data layer variable per parameter**, plus the trigger.

If the import is refused, build the same thing by hand:

- a Custom Event trigger with regex `^gr_`
- a Custom JavaScript variable returning `{{Event}}.replace(/^gr_/, '')`
- one GA4 Event tag using both, with the parameter table below

4. Preview in Tag Manager (Tag Assistant) on the preview deployment. Scroll, switch language, compare a town and share: each action should fire the GA4 event tag.
5. Publish the container.
6. In GA4, go to Admin › Custom definitions and register each parameter below as an event-scoped custom dimension (`percent`, `results`, `query_length`, `area_km2`, `year` can be custom metrics if you prefer). Reports only show parameters once they're registered.
7. Mark `comparison_complete` and `share` as key events.

## Events

| GA4 event | When | Parameters (GA4 name ← site name) |
|---|---|---|
| `story_screen` | A story screen is reached for the first time in a visit | `screen_id` ← screen, `screen_index` ← index, `section` |
| `story_progress` | 25, 50, 75, 100% of the story passed | `percent` |
| `language_select` | EN/ES switch used | `lang_from` ← from, `lang_to` ← to |
| `compare_open` | Compare Gibraltar opened from the header | `origin` ← source |
| `town_search` | Typing pauses for 1.2 s in a town search | `origin` (`compare`, `simulator`), `query_length`, `results` |
| `comparison_complete` | A comparison is shown | `origin` (`search`, `suggestion`, `link`), `town`, `town_code`, `province`, `area_km2`, `verdict`, `year` |
| `comparison_show_year` | "Show me that year" pressed | `town_code`, `year` |
| `simulator_use` | Year slider settles, a town picked, or "go to that year" | `action`, `year`, `town`, `town_code` |
| `share_open` | Share sheet opened | `item_id` ← id |
| `share` (GA4 recommended event) | A share button pressed | `method` ← target (`whatsapp`, `facebook`, `x`, `linkedin`, `copy`, `native`, `download`), `content_type` ← content (`milestone`, `town`, `simulator`), `item_id` ← id, `format` |

Every event also carries `site_language` (`en`, `es`).

A `share` is a share *attempt*: the button was pressed. Whether anything was posted can't be known.

`comparison_complete` with `origin: link` means someone arrived from a shared town link.

Pageviews come from the Google tag itself. Town and milestone arrivals show as their own paths (`/your-town/madrid`, `/reaches-la-linea`).

## Useful reports (GA4 Explorations)

- **Story funnel**: `story_progress` by `percent` (25 → 50 → 75 → 100).
- **Which towns travel**: `comparison_complete` by `town`, split by `origin`. Arrivals by `link` followed by a `search` are the viral loop working.
- **Shares**: `share` by `method` and `content_type`, against `share_open`.
- **Language**: views of `/` vs `/es/` plus `language_select`.

## Checking it works

On the preview deployment, open the console:

```js
dataLayer.filter(e => e.event && e.event.startsWith('gr_'))
```

Then use Tag Manager Preview, and GA4 Admin › DebugView. Events only reach DebugView once consent is granted, or in debug mode.

## Plausible (optional)

Still supported: put the Plausible snippet in `config.json` as `plausibleSnippet` and rebuild. The same events go to both tools. Custom properties need Plausible's Business plan. See `PRIVACY.md`.
