# CV editor with portfolio styling

A single-page app that shows your CV, lets you edit and reorder everything inline, saves it to your account, and exports a print-perfect A4 PDF.

## Restyling (content unchanged)

Your CV keeps its exact text but adopts the portfolio's visual language taken from jeremie.roberrini.com:

- Jost typeface (200–700), loaded via Google Fonts
- Beige paper (#F1F0EC) instead of the grey-blue, with the citric and sage accents from the site
- Header block reworked to match the site's hero rhythm: large light-weight name, "Product Designer" style subline, contact details as a compact meta row, round portrait
- Section headings as small uppercase tracked labels with hairline rules
- Pill/rounded language for skill rows and testimonial cards (2rem radii, as on the site)
- Existing deep green (#122F26) retained only as the ink/accent tone where it complements the beige, so the print result stays high-contrast and ATS-readable

Everything stays A4, two pages, with the same section order: Summary, Professional Experience, Education, Testimonials, Skills.

## The app

One page at `/`:

- **Left: live A4 preview** of the CV at true proportions.
- Every text field is editable in place — click and type: name, title, contact lines, summary, job titles, organisations, locations, dates, bullets, education, testimonials, skill rows.
- **Add / remove**: jobs, bullets, education entries, testimonials, skill rows.
- **Reorder**: move sections up/down, and reorder entries and bullets inside a section.
- **Hidden ATS keywords**: each entry's hidden keyword block is editable in a collapsible panel marked "hidden in export"; in the exported PDF it stays invisible (1px, paper-coloured) exactly as today.
- **Download PDF**: one click produces `Jeremie_Roberrini_CV_2026.pdf` — A4, correct page break before the Beikos entry, colours preserved.
- **Reset to original** to restore the uploaded CV content.

## Accounts and saving

Lovable Cloud is enabled for login and storage:

- Email/password sign-in (magic-link-free, auto-confirm) at `/auth`
- Your CV data is stored as one row per user, so it syncs across devices
- Edits autosave with a "Saved" indicator; the CV is private to your account (row-level security)
- Visiting `/` without a session redirects to sign-in

## Technical notes

- Content lives as typed JSON (sections → entries → bullets + hidden keywords), seeded from the uploaded `CV.html` so nothing is retyped or reworded.
- Cloud table `cvs` (`user_id`, `data jsonb`, `updated_at`) with RLS restricted to `auth.uid()` and the required grants; the migration seeds your CV content as the initial row template in app code, not in SQL.
- PDF export: `@react-pdf/renderer`-style approach is avoided; instead the preview node is rendered with `html2canvas`-free vector output via `jspdf` + a dedicated print stylesheet mirror, so text stays selectable and the ATS keyword layer survives. If fidelity of the hidden text layer can't be guaranteed vector-side, the export falls back to a two-page A4 raster at 300 DPI plus an invisible text layer.
- Portrait photo is extracted from the uploaded PDF and stored as a Lovable Asset (the uploaded HTML referenced a local `jeremie_photo.png` that wasn't included).
- Autosave debounced 800ms; reorder via up/down controls (no drag dependency) to keep it reliable on touch.
- Route `/` gets its own SEO head (title, description, og/twitter tags).
