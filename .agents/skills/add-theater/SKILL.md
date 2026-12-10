---
name: add-theater
description: Add or update an Improv Circus theater, troupe, or venue record using its official website, logo or favicon, public address, and verified social accounts.
---

# Add a theater

Work from the project root. Read `src/_models/data/theater_data.yaml`, `src/_models/theater.js`, `src/_models/location.js`, and `src/_models/social.js` for the current format and supported fields. Search the existing records and `src/images/theaters/` for the same organization before choosing a key. Preserve existing keys because player and show records reference them. Use a short lowercase underscore-separated key for a new record.

## Verify public information

- Identify the official website and use the organization's own name. For a school or program, prefer its official landing page and program-specific accounts. Check the contact, visit, or about pages for the public street address, city, state, and ZIP. For a resident company or a troupe, identify the performance venue explicitly with `location.name` when appropriate. If the organization closed, retain its historical credit and describe the venue as historical in the result. Verify coordinates against the exact address using a map listing before adding numeric `lat` and `lng`.
- Check the footer, contact page, or structured data for official social profile links. Verify any independently discovered accounts match the organization. Store handles in the formats supported by `Social.fromData`. Use organization accounts only and omit unverifiable fields. Clarify if multiple matches or addresses would materially change the record.

## Retrieve the logo

- Inspect the official landing page and homepage for header or footer logos, organization logo metadata, and declared icon links. Check brand or media assets when available. Use a branded favicon or touch icon as a fallback when the main logo is unavailable or unreadable at small sizes. Prefer an official compact mark for profile cards. For a program with no retrievable standalone mark, use its parent organization's official branding when the relationship is clear and disclose the choice.
- Download and decode the image, checking that it is the intended logo and free of clipping. Convert to a real PNG, preserving proportions, colors, and existing transparency. Save to `src/images/theaters/<key>.png`, the model's default logo path. Use `logo` only for a non-default filename stem, such as explicitly shared artwork. If no usable source can be verified, report the gap and ask for the logo.

## Integrate and verify

Update only the requested theater record and its logo. Preserve unrelated YAML. Check that the runtime YAML parser loads the record, the logo resolves and displays, and supported social URLs point to the verified accounts. Run `TZ=UTC pnpm exec eleventy` and inspect the diff. Summarize the added details, cite the source pages, and mention any unverified or historical information. Leave changes local unless asked to commit or publish.
