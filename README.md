# FORME. — Sample Salon & Barbershop

A responsive, fictional salon and barbershop website, built as a sample to show Emilio.

## Open it

No install or build step is needed. Open index.html in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000. You can also run `npm run dev` with Node.js (no install needed).

To create a single offline HTML file with all five pages and images embedded:

```sh
node export-preview.mjs FORME-Preview.html
```

Double-click that exported HTML to explore the entire sample without a server.

Pages: Home, Services, The Crew, Visit, and Book a Chair.

## What works

- Barber and salon service menus with sample starting prices and durations.
- Four fictional team profiles, generated portraits, specialty filters, and direct booking links.
- Four-step booking: service, compatible professional, day/time, and contact details.
- Sample schedules respect studio hours, service length, Mondays off, and Pacific Time.
- Required fields, email validation, back/edit controls, a review summary, and a demo confirmation.
- Downloadable demo calendar event and change-time flow.
- Mobile navigation, responsive layouts, keyboard controls, and reduced-motion support.
- All images, icons, styles, and scripts are local. No third-party fonts, tracking, or packages.

## Demo boundaries

This is a sample website. All people, biographies, prices, availability, studio imagery, and shop details are fictional. The four portraits and studio image are AI-generated assets for this concept.

Booking selections and contact details exist only in page memory. They are not sent or persisted. No real booking, email, text, or payment is made. Calendar exports are explicitly marked as demo events.

Before using this for a real shop, replace the branding, photos, service/pricing, staff, contact/location, and policies with approved business details, then connect a real appointment system with server-side availability and booking confirmation.

## Publish

The entire site is static and works under a subdirectory such as /Sample-Barber-Site/. To publish with GitHub Pages, choose **Settings → Pages → Deploy from a branch → main / (root)** after uploading the source files. No build configuration is needed.


## Validation

JavaScript syntax, all HTML file references, and unique page IDs were checked. Booking transitions, staff/service compatibility, URL preselection, 20,188 generated schedule entries over 90 days, Monday closures, duration limits, date boundaries, HTML escaping, and winter/summer/DST calendar conversion passed automated logic checks. The standalone export was checked for self-contained scripts, images, and page navigation.

A browser binary was unavailable in the build environment, so visual rendering and browser interaction tests could not be completed there.
