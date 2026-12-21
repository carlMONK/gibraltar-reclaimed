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
- **Consent:** the build sets Consent Mode defaults to **denied** for analytics and ads before Tag Manager loads. Until someone accepts, GA4 receives cookieless pings only, and no cookies are set.
- **Data location:** Google processes the data outside the EU too (EU–US Data Privacy Framework).
- **Settings to confirm in GA4:**
  - data retention (2 or 14 months)
  - Google Signals off
  - ads personalisation off
- **Terms:** accept Google's Ads Data Processing Terms in the GA4 account.

## Consent banner (built)

- Shown on the first visit, EN or ES. White card with a red top edge, so it reads as separate from the story.
- **Reject analytics** and **Accept analytics** are the same size and style, so rejecting is as easy as accepting.
- Phones and tablets: a strip at the bottom of the screen. The timeline and everything above it move up by its height, so the banner covers no story content and no navigation. Desktop: a card at the bottom right, over the map.
- "How we use analytics" opens the full notice inside the banner. Nobody has to scroll to the end of the story to read it.
- A **Cookies** button in the top bar, on every screen, reopens the banner. It says which choice is current. The same control also sits in the Privacy and cookies section.
- The choice is stored on the device in local storage (`gr_consent`), not in a cookie, and is never sent anywhere. It is applied before Tag Manager loads on later visits.
- Accept updates Consent Mode `analytics_storage` to granted. Reject leaves everything denied. Ads storage is always denied.

## What the notice says, and why it is accurate

Tag Manager loads on every visit, with Consent Mode defaulted to denied. That is Google's "advanced" consent mode:

- **Before a choice, or after rejecting:** no analytics cookies and no stored identifier. The GA4 tag still sends cookieless pings (page viewed, event, page address, browser and device type, IP address). Google says it uses the IP to estimate location and doesn't store it. The pings can't be joined across visits. Google can use them for modelled visitor totals.
- **After accepting:** `_ga` and `_ga_<ID>` cookies, kept for up to two years.
- **Searches:** the text typed is never sent. Only its length and the chosen town are recorded.
- **Fonts** come from Google Fonts, which sees the IP address.

If you'd rather send nothing at all before consent ("basic" consent mode), set the GA4 tag in Tag Manager to require `analytics_storage` (Tag settings, then Consent settings), then change the notice's wording on cookieless signals. As built, the notice matches advanced mode.

## Still needed

1. Make sure privacy@gibraltarreclaimed.com receives mail (Namecheap email forwarding).
2. Optional: self-host the fonts to drop the Google Fonts request. Technical only, no visual change.

## If Plausible is used as well or instead

- No cookies, EU hosting, standard DPA. Unique visitors are counted with a daily rotating hash.
- Custom properties need the Business plan.
- Ready-made notice, added to the credits automatically when Plausible is configured:
  - EN: "Privacy: visits are counted with Plausible Analytics, which sets no cookies and collects no personal data. Searches are counted by length only, never by what was typed."
  - ES: "Privacidad: las visitas se cuentan con Plausible Analytics, que no usa cookies ni recoge datos personales. De las búsquedas solo se cuenta la longitud, nunca lo que se escribe."
