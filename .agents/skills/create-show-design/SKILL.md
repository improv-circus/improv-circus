---
name: create-show-design
description: Create or revise editable two-page Inkscape SVG show designs and export matching 1000×1000 and 2000×1000 JPEGs for recurring Improv Circus shows or Improv Circus presents a separately branded show, using approved artwork and the established stage layout.
---

# Create a show design

Work from the project root. Use the finished `marketing/improv_circus_aot_sat1.svg` as the canonical editable template and `marketing/Promos/improv_circus_aot_sat1.jpg` and `improv_circus_banner_aot_sat1.jpg` as its visual references. The Kids variant is `marketing/improv_circus_aot_sat1_kids.svg`. The older Wry vs Dry document in the sibling `Wry vs Dry` directory is historical reference for distinct show-logo presentations. Wry vs Dry is deprecated.

## Confirm the brief

Before creating files, confirm with the user:

- Show identity, including whether it is Improv Circus alone or Improv Circus presents a separate show. For the latter, require the user to specify the separate approved show logo.
- Exact tagline and variants. Standard Improv Circus options are “Head-to-Head Improv Comedy for All Ages!” and “Head-to-Head Improv Comedy for Kids!”. Use All Ages artwork when requested for the website.
- Theater and approved logo. Confirm whether to omit the theater logo if no venue is specified.
- Date specification: none, recurring schedule (for example, “First Saturdays”), or a specific date. Confirm exact audience-facing date wording and whether to include a time, with the exact time text (for example, “6:30pm”). Use the user's confirmed information. Do not derive schedules from website show data.
- Output filenames, including audience suffixes and whether any existing files should be revised in place.

## Approved assets

Use the existing `marketing` symlink to the user's OneDrive Marketing directory. Resolve its target and confirm it exists. All assets under `marketing` are approved, including existing template images. Prefer current assets in `marketing/Assets/00_brand_logos`, `05_backgrounds`, and `10_theater_logos`. Existing project team/player headshots and logos and theater images in the project image directories are also approved. Inspect assets before selecting them and preserve their original proportions and transparency. Request approval for other assets, including external assets. Generate new images or variations of existing assets only when expressly requested by the user. Retain the original source files.

## Mandatory layout

Copy the canonical SVG for new designs, preserving both named Inkscape pages, layers, stage image placement, crop, spotlight, embedded artwork, editable text, and existing shadow filters. Use pixel coordinates relative to each page's top-left corner. The source uses millimeter-scale SVG units at 96 dpi (multiply pixels by 25.4/96 and add the page origin). Its square page begins at SVG coordinates (0, 0), and the banner at (265.45233, 1.2174565). Preserve the actual page geometry if editing an existing version.

| Element | Square (1000 × 1000 px) | Banner (2000 × 1000 px) |
|---|---|---|
| Stage | Existing exact crop from template | Existing exact crop from template |
| Theater logo | x=65, y=55, fit within 155 × 155 px | x=76, y=55, fit within 200 × 200 px |
| Improv Circus logo | x=56, y=213, width=888 px | x=450, y=175, width=1100 px |
| Schedule | Center x=795.16; baselines y=98.38, 146.38 | Center x=1672; baselines y=98, 162 |
| Tagline | Center x=500; baselines y=800, 895 | Center x=1000; baselines y=855, 950 |

Use the original aspect ratio of the approved red-and-gold ribbon logo (`Assets/00_brand_logos/improv-circus-logo.png`, 1536×814). The theater logo sits at upper left on both pages. For a theater logo of a different aspect ratio, fit proportionally into its box, aligning left and top. Embed assets so the SVG is portable. For the regular Improv Circus show, omit the triangular marquee, Wry vs Dry logos, and Presents branding.

Schedule uses Corbel Bold, 36 pt (48 px, SVG 12.7 units) on square and 48 pt (64 px, SVG 16.9333 units) on banner, centered, with line spacing 1, fill #FFF700 and the template's existing shadow filters (filter155 and filter155-3). Keep two lines when date and time are present. Omit the schedule if neither is requested; if only one line is requested use the first baseline. Fit within the top-right region with a minimum 40 px right margin on square and 70 px on banner. Do not use substitute fonts.

Tagline uses Boogaloo Regular, 56 pt (74.6667 px, SVG 19.7556 units) on square and 72 pt (96 px, SVG 25.4 units) on banner. Center both lines, line one “Head-to-Head”, line two “Improv Comedy for All Ages!” or “Improv Comedy for Kids!”. Preserve #FFF700 fill, round black 5 px outline (SVG 1.32292 units), stroke-before-fill paint order, and the exact template shadows (filter151 and filter153 on square, filter151-7 and filter153-1 on banner). For alternative approved copy, use the same appearance and line arrangement where possible. Reduce font sizes only as needed to fit the designated region and preserve readable margins, applying the same size to both tagline lines. Keep the logo and typography positions, colors, fonts and shadows fixed unless the user explicitly requests a change.

### Separate show logo

When the user requests “Improv Circus presents...” with a separate show identity, use the approved Presents logo (Assets/00_brand_logos/improv-circus-presents.png) in the top-center space between theater and schedule. Fit within x=235–610, y=35–180 on square and x=335–1400, y=35–165 on banner, preserving aspect ratio and centering within that region. Place the user-specified separate show logo in the main logo area, proportionally fitting the regular logo's bounding rectangle. Preserve the stage, theater and schedule placement, typography and tagline treatment. Use the triangular marquee only if explicitly requested and keep it behind the separate logo. Confirm any layout adjustments that go beyond fitting the assets and text into these areas.

## Save and export

Use `marketing/<show>_<theater>_<schedule>.svg` and export to `marketing/Promos/<show>_<theater>_<schedule>.jpg` and `marketing/Promos/<show>_banner_<theater>_<schedule>.jpg`. For additional variants append the confirmed suffix (for example `_kids`) immediately before the extension of each file. Confirm these names with the user before generating new files. Update the SVG document name and each page's relative export filename to the corresponding JPEG; retain 96 dpi. Keep artwork editable and both pages in one SVG per variant.

Export each page at its exact bounds and 96 dpi using Inkscape when available. If JPEG export is unavailable, render the page to a lossless PNG at its final pixel dimensions and convert to genuine JPEG at quality 100 with 4:4:4 chroma sampling (no color subsampling). A standards-compliant SVG renderer such as librsvg can be used when Inkscape is unavailable, with an exact page-specific viewBox, width and height. Ensure only the corresponding page's layer is rendered. Verify that Corbel Bold and Boogaloo Regular resolve to the actual font files before rendering. Use the approved `marketing/Assets/15_fonts/Boogaloo/Boogaloo-Regular.ttf`; On WSL, Corbel Bold is available at `/mnt/c/Windows/Fonts/corbelb.ttf`. Use a temporary fontconfig configuration if needed. Keep temporary rendering files outside the persistent output directory.

The Marketing symlink points outside the repository; obtain required filesystem escalation before writing there. Website updates are made when requested: copy the designated JPEGs to `src/images/shows/` and set the matching show type's `image` and `banner_image` fields in `src/_models/data/show_types.yaml`.

## Verify and review

Inspect all exported images at full size and reduced size. Verify exact 1000×1000 and 2000×1000 JPEG dimensions, correct fonts, stage crop, proportions, centered main logo and tagline, top-left theater logo, upper-right schedule, no clipping or overlaps, and correct audience wording. Confirm that each editable SVG contains both pages and matching approved assets. Correct visual problems before presenting the results.

Export the complete designs, show previews and link to their editable SVGs and JPEGs. Ask the user to review the designs and request changes or approve them. Remain available to revise the current files, render affected pages again, and repeat the review before completing the skill invocation.
