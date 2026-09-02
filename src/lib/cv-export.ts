/**
 * Export uses the browser's own print engine so the PDF keeps real vector text
 * (correct kerning, selectable/searchable, ATS friendly).
 */
export async function printCv() {
  if (typeof window === "undefined") return;

  // Wait for webfonts so metrics are final before the print snapshot.
  try {
    await document.fonts?.ready;
  } catch {
    /* ignore */
  }

  // Wait for images inside the CV pages.
  const imgs = Array.from(
    document.querySelectorAll<HTMLImageElement>("[data-cv-page] img"),
  );
  await Promise.all(
    imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }),
    ),
  );

  window.print();
}
