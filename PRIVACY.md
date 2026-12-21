# Privacy review pack

For the privacy review. Analytics runs through Google Tag Manager (GTM-WJW98F7D) to GA4. Plausible stays available as a cookieless option.

## What the site itself sends

- **Cookies and storage:** the site sets no cookies of its own. Browser storage is used only for interface state and holds no identifiers.
- **Events:** custom events go to `dataLayer` (full list in `ANALYTICS.md`). They carry only:
  - interface language
  - which story screen or percentage was reached
  - the share target
  - for comparisons, the municipality compared (name, INE code, province, area)
  - for the simulator, the year chosen
  - for town searches, **only the length of what was typed and the number of results**, never the text
- **Nothing typed by a visitor leaves the browser.** No names, emails, accounts or free text.
- **Third parties loaded:**
  - Google Fonts (fonts.googleapis.com, fonts.gstatic.com): sees the visitor's IP address when the font loads.
  - Google Tag Manager, and through it GA4.

## GA4

- **Cookies:** GA4 sets first-party cookies (`_ga`, `_ga_<id>`) when `analytics_storage` is granted.
- **Consent:** the build sets Consent Mode defaults to **denied** for analytics and ads before Tag Manager loads. Until a consent banner exists, GA4 receives cookieless pings only, and no cookies are set.
- **Data location:** Google processes the data outside the EU too (EU–US Data Privacy Framework).
- **Settings to confirm in GA4:**
  - data retention (2 or 14 months)
  - Google Signals off
  - ads personalisation off
- **Terms:** accept Google's Ads Data Processing Terms in the GA4 account.

## Consent banner (built)

- Shown on the first visit, EN or ES, above the timeline.
- **Reject** and **Accept** are the same size and style, so rejecting is as easy as accepting.
- The choice is stored on the device (`gr_consent`) and applied before Tag Manager loads on later visits.
- Accept updates Consent Mode `analytics_storage` to granted. Reject leaves everything denied. Ads storage is always denied.
- "Change cookie settings" sits in the Privacy and cookies section at the end of the story and reopens the banner at any time.
- The **Privacy and cookies** notice (EN and ES) sits next to the sources. It says what is collected, what isn't, Google Fonts, and how to change the choice.

## Still needed

1. **A contact for privacy questions.** Set `"privacyContact": "you@…"` in `config.json`, using an address not tied to any company, and rebuild. It appears at the end of the privacy notice.
2. Optional: self-host the fonts to drop the Google Fonts request. Technical only, no visual change.

## If Plausible is used as well or instead

- No cookies, EU hosting, standard DPA. Unique visitors are counted with a daily rotating hash.
- Custom properties need the Business plan.
- Ready-made notice, added to the credits automatically when Plausible is configured:
  - EN: "Privacy: visits are counted with Plausible Analytics, which sets no cookies and collects no personal data. Searches are counted by length only, never by what was typed."
  - ES: "Privacidad: las visitas se cuentan con Plausible Analytics, que no usa cookies ni recoge datos personales. De las búsquedas solo se cuenta la longitud, nunca lo que se escribe."
