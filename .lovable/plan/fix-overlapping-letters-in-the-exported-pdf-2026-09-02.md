# Fix overlapping letters in the exported PDF

## What's happening

The PDF is currently produced by taking a screenshot of the page (html2canvas-pro) and pasting the image into the PDF. That screenshot engine re-measures every character itself instead of letting the browser do it. With the Jost web font — especially where letter-spacing is applied (section titles, name, testimonial author lines) — its measurements drift from the real ones, so glyphs get squeezed on top of each other. It also means the CV is a picture, not real text.

## The fix: export through the browser's own print engine

Replace the screenshot export with a print-based export. The browser renders the CV with its real typography and produces a true vector PDF — no kerning drift, crisp text at any zoom, real selectable/searchable text (better for ATS than the invisible layer hack we use today).

What changes for you: pressing "Download PDF" opens the browser's print dialog with the CV already laid out at A4, margins removed, backgrounds enabled; you choose "Save as PDF". One extra click, dramatically better output.

## Work

- Add a print stylesheet: `@page { size: A4; margin: 0 }`, hide the app chrome (header, sidebar, builder panel), unset the preview scaling transform, force each CV page to exactly 210x297mm with `break-after: page`, and enable background colour printing (`print-color-adjust: exact`) so the beige header and citric bars survive.
- Make sure the portrait image and the Jost webfont are fully loaded before printing (`document.fonts.ready`).
- Rewire the Download button to trigger printing instead of `exportCvToPdf`, with a short note in the UI telling you to pick "Save as PDF".
- Keep the hidden ATS keyword layer visible-to-parsers but invisible on paper (white text stays, as today).
- Remove the now-unused jspdf / html2canvas-pro path and dependencies.

## If you'd rather keep the one-click download

Alternative I can do instead: keep the automatic file download but stop the drift by pinning text metrics — self-host Jost as a local woff2, drop letter-spacing to 0 in the exported clone, and bump raster scale. This keeps one click but the PDF stays an image and quality is strictly worse. I recommend the print route.

## Technical notes

- `src/lib/cv-export.ts` becomes a thin `printCv()` helper (await fonts + images, then `window.print()`); jspdf/html2canvas-pro imports removed.
- Print rules live in `src/styles.css` under a `@media print` block, targeting `[data-cv-page]` and the wrapper in `src/routes/index.tsx` (the `scale-[0.62]…` transform must be reset to `none` in print).
- `src/routes/index.tsx`: `download` callback calls `printCv()`; loading spinner state can go.
