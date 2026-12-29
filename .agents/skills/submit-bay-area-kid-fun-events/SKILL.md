---
name: submit-bay-area-kid-fun-events
description: Check whether upcoming Improv Circus performances appear on Bay Area Kid Fun and draft a calendar submission email for missing and upcoming shows.
---

# Check Bay Area Kid Fun

- Get upcoming performances from `getSiteData().shows` in `src/_models/siteData.js`, which resolves show-type defaults and individual overrides. Use each show's local date and time, venue, and public show or ticket URL.
- Review [Family Friendly Events](https://www.bayareakidfun.com/family-friendly-events-in-the-bay-area/) and [Weekend Highlights](https://www.bayareakidfun.com/weekend-highlights/). Check the relevant month and weekend for the troupe name, show and guest edition names, generic family improv titles, and the venue. Confirm plausible matches against the date, venue, and time where supplied. When the page links to a series or date range, inspect the linked schedule to verify the specific performance date.
- Use the last month with its own published event section as the coverage horizon. Include confirmed shows through the end of the second calendar month after that month. Listings that carry over from earlier months do not extend the horizon.
- Report each show as listed, missing, or unverified. Use missing for dates within the published coverage with no matching entry. Use unverified for dates past the published horizon, inaccessible coverage, or ambiguous matches. A search engine result alone does not establish coverage. Include the calendar links and any blockers in the report.

# Check the submission channel

Bay Area Kid Fun had no public event submission form or recurrence controls when reviewed. Recheck for a public submission link during the audit. Until a public form is available, draft one calendar-listing email to Jamie@BayAreaKidFun.com, the promotion contact on the site's [advertising page](https://www.bayareakidfun.com/advertising-on-bay-area-kid-fun/). Include missing dates and confirmed dates in the two-month window beyond published coverage.

- Use a short subject and greet Jamie. Open with one short paragraph asking for calendar consideration, describing the all-ages show, and explaining what makes it fun for kids. For example, two teams turn audience suggestions into games, songs, and silly characters, and kids can call out ideas and see them come to life onstage.
- Give each show one paste-ready line in the site's non-featured format, `[Show title](show URL) – City, Month Day`. Prefer the date-specific public show link and include a featured guest in the linked title when applicable. Limit each line to the linked title, city, and date.
- Sign as Improv Circus. After the signature, outside the draft, add `Email this to Jamie@BayAreaKidFun.com`. Use the current verified submission address if it changes. Send only with explicit email authorization.

If the site adds a public submission form, inspect its live fields and recurrence options. When authorized, submit the same eligible set through the form. Group dates only if the form can represent the exact set with shared listing details. Check for previous pending submissions and record each successful confirmation.
