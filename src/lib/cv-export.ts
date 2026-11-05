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

/** Download the current CV pages as a standalone HTML file. */
export async function downloadCvHtml(filename = "CV.html") {
  if (typeof window === "undefined") return;
  const pages = document.querySelector<HTMLElement>(".print-pages");
  if (!pages) throw new Error("CV not found");
  const clone = pages.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[contenteditable]").forEach((el) => el.removeAttribute("contenteditable"));
  // Inline images as data URLs so the file works offline.
  await Promise.all(
    Array.from(clone.querySelectorAll("img")).map(async (img) => {
      if (img.src.startsWith("data:")) return;
      try {
        const blob = await (await fetch(img.src)).blob();
        img.src = await new Promise<string>((r) => {
          const fr = new FileReader();
          fr.onload = () => r(fr.result as string);
          fr.readAsDataURL(blob);
        });
      } catch { /* keep url */ }
    }),
  );
  let css = "";
  for (const sheet of Array.from(document.styleSheets)) {
    try { css += Array.from(sheet.cssRules).map((r) => r.cssText).join("\n"); } catch { /* cross-origin */ }
  }
  const fonts = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
    .filter((l) => l.href.includes("fonts.googleapis"))
    .map((l) => `<link rel="stylesheet" href="${l.href}">`).join("\n");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${document.title}</title>${fonts}<style>${css}
body{background:#e5e5e5;margin:0;padding:24px;display:flex;justify-content:center}
.print-pages{display:flex;flex-direction:column;gap:24px}
@media print{body{background:none;padding:0}.print-pages{gap:0}}</style></head><body>${clone.outerHTML}</body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
